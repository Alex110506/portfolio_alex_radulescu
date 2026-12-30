import { clamp, css, ease, easeOut, lerp, mix, rng, seg } from './math'
import type { RGB } from './math'
import { DOTTED, LETTERS } from './letters'
import { holdViewport } from './viewport'

const INK: RGB = [23, 23, 31]
const CREAM: RGB = [247, 242, 230]

const SECTIONS = ['hero', 'work', 'toolkit', 'path', 'awards', 'contact'] as const
type SectionName = (typeof SECTIONS)[number]

interface Section {
  top: number
  // Scroll distance over which the pinned stage plays; 0 when the section isn't pinned.
  travel: number
  height: number
}

interface DotState {
  x: number
  y: number
  r: number
  color: RGB
  alpha: number
}

interface Particle {
  word: number
  // Home inside its word, relative to the word's box.
  wx: number
  wy: number
  wr: number
  // Where it drifts before the words form, and where it scatters to, as fractions of the screen.
  sx: number
  sy: number
  ex: number
  ey: number
  delay: number
  phase: number
}

export interface StageOptions {
  back: HTMLCanvasElement
  front: HTMLCanvasElement
  sky: HTMLElement
  clouds: HTMLElement[]
  progress: HTMLElement
  onSection: (id: string) => void
  onNight: (night: boolean) => void
  onStar: (index: number) => void
}

const hex = (value: string): RGB => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as RGB
const sky = (...stops: string[]) => stops.map(hex)
const SKIES = {
  dawn: sky('#a9b8e6', '#cdd0ec', '#efdccf', '#f8caa8'),
  day: sky('#83a7e2', '#a6c4ec', '#d2e1f2', '#eff2f3'),
  dusk: sky('#5563b0', '#a593c4', '#e3a585', '#f1bd70'),
  ember: sky('#26255f', '#4b4182', '#955d7a', '#d9996b'),
  night: sky('#11133a', '#1b1d54', '#2f2b66', '#553d6c'),
  deep: sky('#090b24', '#0f1236', '#171946', '#272252'),
  violet: sky('#1b2156', '#2c3375', '#574f8e', '#8d7096'),
}

// How each project sheet arrives and leaves, in fractions of the screen and degrees.
const CARD_IN = [
  { x: 0.1, y: 1, r: -26 },
  { x: 0.55, y: 0.9, r: 34 },
  { x: 0.7, y: 0.55, r: -30 },
  { x: -0.5, y: 0.9, r: 28 },
  { x: 0.25, y: 1.1, r: -34 },
  { x: 0.75, y: 0.9, r: 24 },
]
const HERO_OUT: Record<string, { x: number; y: number; r: number }> = {
  dots: { x: -0.75, y: 0.35, r: -16 },
  verm: { x: 0.6, y: 0.5, r: 20 },
  ink: { x: 0.75, y: 0.25, r: 22 },
  vellum: { x: -0.1, y: 0.75, r: -18 },
}
const LETTER_SPIN = [-50, 38, -30, 44, -42]
const DISPLAY_FONT = '"Gilda Display"'

const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector))
const one = (selector: string) => document.querySelector<HTMLElement>(selector)
const fade = (el: HTMLElement | null, alpha: number, shift = 0) => {
  if (!el) return
  el.style.opacity = alpha.toFixed(3)
  el.style.transform = shift ? `translate3d(0,${shift.toFixed(1)}px,0)` : ''
  el.style.pointerEvents = alpha < 0.1 ? 'none' : ''
}

export function startStage(options: StageOptions) {
  const { back, front, clouds } = options
  const backCtx = back.getContext('2d')!
  const frontCtx = front.getContext('2d')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  const el = {
    title: one('[data-hero-title]'),
    scrollCue: one('[data-scroll-cue]'),
    about: one('[data-about]'),
    heroPapers: all('[data-hero-paper]'),
    cards: all('[data-card]'),
    workIntro: one('[data-work-intro]'),
    statement: one('[data-statement]'),
    panel: one('[data-panel]'),
    words: all('[data-word]'),
    captions: all('[data-caption]'),
    stars: all('[data-star]'),
    lines: Array.from(document.querySelectorAll<SVGLineElement>('[data-line]')),
    nav: one('[data-nav]'),
    pathDetail: one('[data-path-detail]'),
    track: one('[data-track]'),
    backTrack: one('[data-back-track]'),
    notes: all('[data-note]'),
  }
  const anchors = new Map(all('[data-anchor]').map((node) => [node.dataset.anchor!, node]))
  const navTargets = all('[data-nav-target]')

  let W = 0
  let H = 0
  let sections = {} as Record<SectionName, Section>
  let skyKeys: [number, RGB[], number][] = []
  let navTops: [number, string][] = []
  let restPhoto = { x: 0, y: 0 }
  // Where the portrait ends up beside, or on phones below, the About text.
  let aboutPhoto = { x: 0, y: 0, scale: 1 }
  let titleBottom = 0
  let trackSpan = 0
  let backSpan = 0
  let particles: Particle[] = []
  let smoothY = window.scrollY
  let velocity = 0
  let lastTick = 0
  let lastY = 0
  let navAway = false
  let frame = 0
  let born = 0
  let lastSection = ''
  let lastNight: boolean | undefined
  let lastStar = -2
  let lastSky = ''

  const random = rng(42)
  const night = Array.from({ length: 240 }, () => ({
    x: random(),
    y: random() ** 1.3,
    r: 0.4 + random() ** 3 * 1.3,
    phase: random() * 6.28,
  }))

  // --- Measuring -----------------------------------------------------------

  function buildParticles() {
    particles = []
    const seeded = rng(7)
    el.words.forEach((word, index) => {
      const w = word.offsetWidth
      const h = word.offsetHeight
      if (!w || !h) return
      const style = getComputedStyle(word)
      const size = parseFloat(style.fontSize)
      const probe = document.createElement('canvas')
      probe.width = w
      probe.height = h
      const ctx = probe.getContext('2d', { willReadFrequently: true })!
      ctx.font = `${size}px ${DISPLAY_FONT}, serif`
      ctx.textBaseline = 'middle'
      ctx.fillText(word.textContent ?? '', 0, h * 0.5)
      const { data } = ctx.getImageData(0, 0, w, h)
      const cell = Math.max(3, size / 25)
      for (let y = cell / 2; y < h; y += cell) {
        for (let x = cell / 2; x < w; x += cell) {
          let ink = 0
          for (const [ox, oy] of [[0, 0], [-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) {
            const px = clamp(Math.round(x + ox * cell), 0, w - 1)
            const py = clamp(Math.round(y + oy * cell), 0, h - 1)
            ink += data[(py * w + px) * 4 + 3] / 1275
          }
          if (ink < 0.18) continue
          const along = seeded()
          particles.push({
            word: index,
            wx: x,
            wy: y,
            wr: cell * 0.5 * Math.sqrt(ink),
            sx: 0.06 + along * 0.88,
            sy: 0.68 - along * 0.12 + Math.sin(along * 7) * 0.05 + (seeded() + seeded() - 1) * 0.17,
            ex: seeded(),
            ey: seeded() ** 1.3,
            delay: seeded(),
            phase: seeded() * 6.28,
          })
        }
      }
    })
  }

  function measure() {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    W = document.documentElement.clientWidth
    // The front canvas is hidden, and so has no height, when motion is off.
    const canvasHeight = front.clientHeight || back.clientHeight
    for (const canvas of [back, front]) {
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(canvasHeight * dpr)
      canvas.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    sections = Object.fromEntries(
      SECTIONS.map((name) => {
        const node = one(`[data-sec="${name}"]`)!
        const stage = node.querySelector<HTMLElement>('[data-stage]')
        const pinned = stage ? getComputedStyle(stage).position === 'sticky' : false
        const top = node.getBoundingClientRect().top + window.scrollY
        const height = node.offsetHeight
        return [name, { top, height, travel: pinned ? height - stage!.offsetHeight : 0 }]
      }),
    ) as Record<SectionName, Section>
    H = one('[data-sec="hero"] [data-stage]')!.offsetHeight

    const at = (name: SectionName, p: number) => sections[name].top + (sections[name].travel || sections[name].height * 0.6) * p
    // [scroll position, colours, how dark it is]
    skyKeys = [
      [0, SKIES.dawn, 0],
      [at('hero', 0.6), SKIES.day, 0],
      [at('work', 0.8), SKIES.day, 0],
      [at('work', 1) + H * 0.15, SKIES.dusk, 0.35],
      [at('toolkit', 0), SKIES.ember, 0.8],
      [at('toolkit', 0.45), SKIES.night, 1],
      [at('path', 0), SKIES.deep, 1],
      [at('path', 1), SKIES.deep, 1],
      [at('awards', 0.15), SKIES.night, 1],
      [at('awards', 1), SKIES.violet, 0.9],
      [sections.contact.top - H * 0.35, SKIES.dusk, 0.35],
      [sections.contact.top - H * 0.02, SKIES.dawn, 0],
    ]
    navTops = navTargets.map((node) => [node.getBoundingClientRect().top + window.scrollY, node.id])

    const photo = el.heroPapers.find((node) => node.dataset.heroPaper === 'photo')
    if (photo) {
      restPhoto = {
        x: photo.offsetLeft + photo.offsetWidth / 2,
        y: photo.offsetTop + photo.offsetHeight / 2,
      }
      const { offsetWidth: w, offsetHeight: h } = photo
      if (W < 900 && el.about) {
        // Browser toolbars can leave little room under the text. The picture shrinks to fit,
        // and on the shortest screens runs off the bottom edge instead of covering the text.
        const top = el.about.offsetTop + el.about.offsetHeight + 22
        const height = Math.min((W * 0.52 * h) / w, Math.max(H - top - 24, 150))
        aboutPhoto = { x: W * 0.5, y: Math.max(H * 0.72, top + height / 2), scale: height / h }
        if (aboutPhoto.y + height / 2 > H - 24) aboutPhoto.y = top + height / 2
      } else {
        aboutPhoto = { x: W * 0.75, y: H * 0.54, scale: Math.min((W * 0.25) / w, (H * 0.68) / h) }
      }
    }
    titleBottom = el.title ? el.title.offsetTop + el.title.offsetHeight : 0
    trackSpan = el.track ? Math.max(0, el.track.scrollWidth - W) : 0
    backSpan = el.backTrack ? Math.max(0, el.backTrack.scrollWidth - W) : 0
    buildParticles()
    lastSky = ''
  }

  const progress = (name: SectionName, y: number) => {
    const s = sections[name]
    return s.travel ? (y - s.top) / s.travel : 1
  }

  // --- Background: sky, clouds, stars, outlined letters ------------------------

  function paintSky(y: number) {
    let i = 0
    while (i < skyKeys.length - 2 && y > skyKeys[i + 1][0]) i++
    const [fromY, from, fromDark] = skyKeys[i]
    const [toY, to, toDark] = skyKeys[i + 1]
    const t = seg(y, fromY, toY)
    const stops = from.map((color, k) => css(mix(color, to[k], t)))
    const gradient = `linear-gradient(180deg, ${stops[0]} 0%, ${stops[1]} 36%, ${stops[2]} 74%, ${stops[3]} 100%)`
    if (gradient !== lastSky) {
      options.sky.style.background = gradient
      lastSky = gradient
    }
    const dark = lerp(fromDark, toDark, t)
    const isNight = dark > 0.55
    if (isNight !== lastNight) {
      lastNight = isNight
      options.onNight(isNight)
    }
    return dark
  }

  function driftClouds(y: number, time: number, dark: number) {
    const depth = [0.035, 0.05, 0.022]
    clouds.forEach((cloud, i) => {
      const sway = Math.sin(time * 0.05 + i * 2) * 18
      const x = (i === 1 ? -1 : 1) * -y * depth[i] * 0.55 + sway
      cloud.style.transform = `translate3d(${x.toFixed(1)}px,${(-y * depth[i] * 0.25).toFixed(1)}px,0)`
      cloud.style.opacity = lerp(0.88, 0.1, dark).toFixed(3)
    })
  }

  function drawStars(ctx: CanvasRenderingContext2D, dark: number, time: number) {
    const visible = seg(dark, 0.8, 1)
    if (!visible) return
    for (const star of night) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 1.3 + star.phase)
      ctx.fillStyle = css(CREAM, visible * twinkle * 0.85)
      ctx.beginPath()
      ctx.arc(star.x * W, star.y * back.clientHeight, star.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Where each word starts and how big it is. The words run into each other a little and slip behind the papers.
  // Wide: AI top right, Web below it, DevOps across the middle. Narrow: Web and AI side by side over DevOps.
  function placeWord(word: number) {
    const top = titleBottom + 8
    if (W < 900 && W < H * 1.2) {
      const room = H * 0.6 - top
      const fit = Math.min(W, room / 0.545)
      const first = top + (room - fit * 0.545) / 2 + fit * 0.3
      return {
        x: W * [0.53, 0.04, 0.025][word],
        y: word === 2 ? first + fit * 0.185 : first,
        size: fit * [0.42, 0.275, 0.285][word],
      }
    }
    if (word === 0) return { x: W * 0.66, y: H * 0.385, size: Math.min((H * 0.385 - 30) / 0.715, W * 0.29) }
    if (word === 1) return { x: W * 0.69, y: H * 0.535, size: Math.min(H * 0.26, W * 0.145) }
    // Short enough that the tail of the p shows above the papers, and placed so its s just crosses the W of Web.
    const size = Math.min(W * 0.2, H * 0.32)
    return { x: Math.max(W * 0.045, W * 0.705 - size * 3.32), y: top + size * 0.72 + H * 0.012, size }
  }

  const letterSpin = (index: number, p: number) =>
    (LETTER_SPIN[index % LETTER_SPIN.length] * ease(seg(p, 0.06, 0.56)) * Math.PI) / 180

  // The point inside a letter that its dot rises from.
  function dotOrigin(i: number) {
    const { word, x, pivot } = DOTTED[i]
    const at = placeWord(word)
    return { x: at.x + (x + pivot[0]) * at.size, y: at.y + pivot[1] * at.size }
  }

  function drawLetters(ctx: CanvasRenderingContext2D, p: number, intro: number) {
    const alpha = (1 - seg(p, 0.36, 0.56)) * intro
    if (alpha <= 0) return
    ctx.strokeStyle = css(INK, 0.5 * alpha)
    LETTERS.forEach(({ word, x, pivot, outline }, i) => {
      const at = placeWord(word)
      const scale = at.size / 1000
      ctx.save()
      ctx.translate(at.x + (x + pivot[0]) * at.size, at.y + pivot[1] * at.size)
      ctx.rotate(letterSpin(i, p))
      ctx.scale(scale, scale)
      ctx.translate(-pivot[0] * 1000, -pivot[1] * 1000)
      ctx.lineWidth = 1.1 / scale
      ctx.stroke(outline)
      ctx.restore()
    })
    // The tops dissolve before they reach the nav links.
    const veil = ctx.createLinearGradient(0, 48, 0, 130)
    veil.addColorStop(0, '#000')
    veil.addColorStop(1, 'transparent')
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = veil
    ctx.fillRect(0, 0, W, 130)
    ctx.restore()
  }

  // --- Sections --------------------------------------------------------------

  function moveHero(p: number) {
    fade(el.title, 1 - seg(p, 0.1, 0.28), -40 * seg(p, 0.1, 0.28))
    fade(el.scrollCue, 1 - seg(p, 0.02, 0.12))
    const t = ease(seg(p, 0.12, 0.62))
    for (const paper of el.heroPapers) {
      const rest = Number(paper.dataset.rot)
      if (paper.dataset.heroPaper === 'photo') {
        // The portrait stays behind and becomes the About picture.
        const scale = lerp(1, aboutPhoto.scale, t)
        const x = lerp(0, aboutPhoto.x - restPhoto.x, t)
        const y = lerp(0, aboutPhoto.y - restPhoto.y, t)
        paper.style.transform = `translate3d(${x}px,${y}px,0) rotate(${lerp(rest, 3, t)}deg) scale(${scale})`
        continue
      }
      const out = HERO_OUT[paper.dataset.heroPaper!]
      paper.style.transform = `translate3d(${out.x * W * t}px,${out.y * H * t}px,0) rotate(${rest + out.r * t}deg)`
    }
    fade(el.about, seg(p, 0.5, 0.68), 26 * (1 - easeOut(seg(p, 0.5, 0.68))))
  }

  function moveWork(p: number) {
    fade(el.workIntro, seg(p, 0.22, 0.38) * (1 - seg(p, 0.8, 0.9)))
    el.cards.forEach((card, i) => {
      const from = CARD_IN[i]
      const rest = Number(card.dataset.rot)
      const arrive = easeOut(seg(p, -0.12 + i * 0.05, 0.24 + i * 0.05))
      const leave = seg(p, 0.78 + (5 - i) * 0.012, 1.02) ** 2
      const x = from.x * W * (1 - arrive) - leave * W * (0.75 + (i % 3) * 0.12)
      const y = from.y * H * (1 - arrive) - leave * H * (0.5 + (i < 3 ? 0.1 : 0.35))
      const r = rest + from.r * (1 - arrive) + leave * (i % 2 ? -34 : 26)
      card.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg)`
    })
  }

  function moveToolkit(p: number) {
    fade(el.statement, 1 - seg(p, 0.16, 0.26), -24 * seg(p, 0.16, 0.26))
    fade(el.panel, seg(p, 0.3, 0.42), 24 * (1 - easeOut(seg(p, 0.3, 0.42))))
    el.captions.forEach((caption, i) => fade(caption, seg(p, 0.42 + i * 0.04, 0.54 + i * 0.04)))
  }

  function drawParticles(ctx: CanvasRenderingContext2D, y: number, p: number, time: number) {
    const appear = seg(y, sections.toolkit.top - H * 0.75, sections.toolkit.top)
    const scatter = ease(seg(p, 0.88, 1.16))
    const alpha = appear * (1 - seg(p, 1, 1.2))
    if (!alpha) return
    const boxes = el.words.map((word) => word.getBoundingClientRect())
    ctx.fillStyle = css(CREAM, alpha * 0.92)
    ctx.beginPath()
    for (const dot of particles) {
      const formed = ease(clamp(seg(p, 0.14, 0.5) * 1.6 - dot.delay * 0.6)) * (1 - scatter)
      const loose = 1 - formed
      const fromX = lerp(dot.sx, dot.ex, scatter) * W + Math.cos(time * 0.5 + dot.phase) * 9
      const fromY = lerp(dot.sy, dot.ey, scatter) * H + Math.sin(time * 0.6 + dot.phase) * 9 + (1 - appear) * H * 0.35
      const x = lerp(boxes[dot.word].left + dot.wx, fromX, loose)
      const py = lerp(boxes[dot.word].top + dot.wy, fromY, loose)
      const r = lerp(dot.wr, 1.5, loose)
      ctx.moveTo(x + r, py)
      ctx.arc(x, py, r, 0, Math.PI * 2)
    }
    ctx.fill()
  }

  function movePath(p: number) {
    if (!el.stars.length) return
    const pinned = sections.path.travel > 0
    const last = el.stars.length - 1
    const drawn = pinned ? seg(p, 0.06, 0.8) * last : last
    // Each segment grows from its own star towards the next one.
    el.lines.forEach((segment, i) => {
      const [x1, y1, x2, y2] = segment.dataset.line!.split(' ').map(Number)
      const t = clamp(drawn - i)
      segment.setAttribute('x2', String(lerp(x1, x2, t)))
      segment.setAttribute('y2', String(lerp(y1, y2, t)))
      segment.style.visibility = t ? 'visible' : 'hidden'
    })
    el.stars.forEach((star, i) => star.classList.toggle('is-lit', drawn >= i - 0.02))
    const active = pinned ? Math.min(last, Math.floor(drawn + 0.02)) : -1
    if (active !== lastStar) {
      lastStar = active
      options.onStar(active)
    }
  }

  function moveAwards(p: number, time: number) {
    if (!el.track) return
    const pinned = sections.awards.travel > 0
    const t = seg(p, 0.08, 0.94)
    el.track.style.transform = pinned ? `translate3d(${(-trackSpan * t).toFixed(1)}px,0,0)` : ''
    if (el.backTrack) el.backTrack.style.transform = `translate3d(${(-backSpan * t).toFixed(1)}px,0,0)`
    const swing = clamp(velocity * 0.06, -7, 7)
    el.notes.forEach((note, i) => {
      const breeze = Math.sin(time * 0.9 + i * 1.7) * 0.7
      note.style.transform = `rotate(${(Number(note.dataset.rot) + breeze + swing).toFixed(2)}deg)`
    })
  }

  // --- The five dots ----------------------------------------------------------

  function atAnchor(name: string, color: RGB, alpha = 1): DotState {
    const node = anchors.get(name)
    if (!node) return { x: 0, y: 0, r: 0, color, alpha: 0 }
    const box = node.getBoundingClientRect()
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: node.offsetWidth / 2, color, alpha }
  }

  // Each stop holds a dot in place from `from` to `to`; between stops it travels.
  function dotStops(i: number): { from: number; to: number; state: () => DotState }[] {
    const at = (name: SectionName, p: number) => sections[name].top + sections[name].travel * p
    const lead = i === 0
    const swarm = (): DotState => ({ x: W * (0.2 + i * 0.15), y: H * 0.62, r: 2, color: CREAM, alpha: 0 })
    const wide = (): DotState => ({ x: W * [0.1, 0.08, 0.3, 0.72, 0.93][i], y: H * [0.4, 0.75, 0.16, 0.2, 0.6][i], r: 7, color: CREAM, alpha: 0 })
    return [
      {
        from: -1,
        to: at('hero', 0.24),
        state: () => ({ ...dotOrigin(i), r: 0, color: INK, alpha: 0 }),
      },
      { from: at('hero', 0.62), to: at('work', -0.12), state: () => atAnchor(`about-${i}`, INK) },
      { from: at('work', 0.28 + i * 0.04), to: at('work', 0.8), state: () => atAnchor(`work-${i}`, INK) },
      { from: at('toolkit', 0), to: at('toolkit', 0.18), state: () => (lead ? atAnchor('statement', CREAM) : swarm()) },
      { from: at('toolkit', 0.38), to: at('toolkit', 1), state: () => (lead ? atAnchor('panel', CREAM) : swarm()) },
      { from: sections.path.top, to: at('path', 1), state: () => (lead ? atAnchor('path', CREAM) : wide()) },
      { from: sections.awards.top, to: at('awards', 1), state: () => (lead ? atAnchor('awards', CREAM) : wide()) },
      { from: sections.contact.top - H * 0.06, to: Infinity, state: () => atAnchor('contact', INK) },
    ]
  }

  function drawDots(ctx: CanvasRenderingContext2D, y: number, intro: number) {
    DOTTED.forEach((_, i) => {
      const stops = dotStops(i)
      let k = stops.length - 1
      while (k > 0 && y < stops[k].from) k--
      const a = stops[k].state()
      let state = a
      if (y > stops[k].to && stops[k + 1]) {
        const b = stops[k + 1].state()
        const t = ease(seg(y, stops[k].to, stops[k + 1].from))
        state = {
          x: lerp(a.x, b.x, t),
          y: lerp(a.y, b.y, t),
          r: lerp(a.r, b.r, t),
          color: mix(a.color, b.color, t),
          alpha: b.alpha > a.alpha ? lerp(a.alpha, b.alpha, seg(t, 0, 0.25)) : lerp(a.alpha, b.alpha, t),
        }
      }
      if (state.alpha <= 0.01 || state.y < -80 || state.y > front.clientHeight + 80) return
      const drop = easeOut(clamp(intro * 1.7 - i * 0.14))
      ctx.fillStyle = css(state.color, state.alpha * drop)
      ctx.beginPath()
      ctx.arc(state.x, state.y - (1 - drop) * 70, state.r, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  // --- Loop --------------------------------------------------------------------

  function render(y: number, now: number) {
    const time = now / 1000
    const intro = clamp((now - born) / 1500)
    const dark = paintSky(y)
    backCtx.clearRect(0, 0, W, back.clientHeight)
    frontCtx.clearRect(0, 0, W, front.clientHeight)
    drawStars(backCtx, dark, time)

    const limit = document.documentElement.scrollHeight - window.innerHeight
    options.progress.style.transform = `scaleX(${clamp(y / Math.max(1, limit))})`
    let current = ''
    for (const [top, id] of navTops) if (y >= top - H * 0.45) current = id
    if (current !== lastSection) {
      lastSection = current
      options.onSection(current)
    }
    // Where text scrolls under the links they step aside, and come back on the way up.
    const flowing = SECTIONS.some((name) => {
      const s = sections[name]
      return !s.travel && y > s.top + 24 && y < s.top + s.height - 24
    })
    if (!flowing || y < lastY - 2) navAway = false
    else if (y > lastY + 2) navAway = true
    if (Math.abs(y - lastY) > 2 || !flowing) lastY = y
    el.nav?.classList.toggle('is-away', navAway)

    if (reduced.matches) {
      // Clouds stay put but still dim at night; the letters scroll away with the page.
      driftClouds(0, 0, dark)
      movePath(1)
      if (y < H) {
        backCtx.save()
        backCtx.translate(0, -y)
        drawLetters(backCtx, 0, 1)
        backCtx.restore()
      }
      return
    }

    driftClouds(y, time, dark)
    const near = (name: SectionName) => {
      const s = sections[name]
      return y > s.top - H * 1.6 && y < s.top + s.height + H * 0.6
    }
    if (near('hero')) {
      const p = progress('hero', y)
      moveHero(p)
      drawLetters(backCtx, p, intro)
    }
    if (near('work')) moveWork(progress('work', y))
    if (near('toolkit')) {
      const p = progress('toolkit', y)
      moveToolkit(p)
      drawParticles(frontCtx, y, p, time)
    }
    if (near('path')) movePath(progress('path', y))
    if (near('awards')) moveAwards(progress('awards', y), time)
    drawDots(frontCtx, y, intro)
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    // Nothing behind an open case study needs to move.
    if (document.querySelector('dialog[open]')) return
    // Ease by elapsed time, so slow frames don't leave the scene trailing behind the scroll.
    const dt = Math.min(0.1, (now - lastTick) / 1000)
    lastTick = now
    const previous = smoothY
    smoothY += (window.scrollY - smoothY) * (1 - Math.exp(-dt * 9))
    if (Math.abs(window.scrollY - smoothY) < 0.3) smoothY = window.scrollY
    const speed = dt ? (smoothY - previous) / (dt * 60) : 0
    velocity += (speed - velocity) * (1 - Math.exp(-dt * 7.7))
    render(smoothY, now)
  }

  const renderStill = () => render(window.scrollY, performance.now())

  function start() {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', renderStill)
    document.documentElement.classList.toggle('motion', !reduced.matches)
    if (reduced.matches) {
      // Drop every inline style the animated version left behind.
      for (const node of [...el.heroPapers, ...el.cards, ...el.notes, ...el.captions, el.title, el.scrollCue, el.about, el.workIntro, el.statement, el.panel, el.track, el.backTrack]) {
        if (!node) continue
        node.style.transform = node.dataset.rot ? `rotate(${node.dataset.rot}deg)` : ''
        node.style.opacity = node.style.pointerEvents = ''
      }
      measure()
      renderStill()
      window.addEventListener('scroll', renderStill, { passive: true })
    } else {
      measure()
      smoothY = window.scrollY
      frame = requestAnimationFrame(tick)
    }
  }

  // Tabbing into a sheet that has flown away brings its section back to rest first.
  const onFocus = (event: FocusEvent) => {
    const target = event.target as HTMLElement
    if (reduced.matches || !target.matches?.(':focus-visible')) return
    const section = target.closest<HTMLElement>('[data-sec]')
    const rest = section?.querySelector<HTMLElement>(target.closest('[data-about]') ? '#about' : '[data-rest]')
    if (!section || !rest || !sections[section.dataset.sec as SectionName].travel) return
    const top = rest.getBoundingClientRect().top + window.scrollY
    if (Math.abs(top - window.scrollY) > H * 0.3) window.scrollTo({ top, behavior: 'instant' })
  }

  let resizeTimer = 0
  const remeasure = () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      measure()
      if (reduced.matches) renderStill()
    }, 80)
  }
  const observer = new ResizeObserver(remeasure)

  born = performance.now()
  const releaseViewport = holdViewport(remeasure)
  start()
  observer.observe(document.body)
  reduced.addEventListener('change', start)
  document.addEventListener('focusin', onFocus)
  // The canvases draw with the web font, so measure again once it is in.
  let live = true
  void document.fonts.load(`40px ${DISPLAY_FONT}`, 'aıst build').then(() => {
    if (!live) return
    measure()
    if (reduced.matches) renderStill()
  })

  return () => {
    live = false
    cancelAnimationFrame(frame)
    window.clearTimeout(resizeTimer)
    observer.disconnect()
    releaseViewport()
    window.removeEventListener('scroll', renderStill)
    reduced.removeEventListener('change', start)
    document.removeEventListener('focusin', onFocus)
  }
}
