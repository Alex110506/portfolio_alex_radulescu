import { lerp, rng } from './math'
import type { Point } from './math'

export type Tone = 'cream' | 'verm' | 'ink' | 'sun' | 'vellum'

const FILL: Record<Tone, string> = {
  cream: '#f4f1e8',
  verm: '#ea5a30',
  ink: '#17171f',
  sun: '#efc765',
  vellum: 'rgba(255,255,255,.74)',
}

// Room around the sheet for its shadow; the canvas hangs this far outside the element.
export const PAD = 30

// 1D value noise: smooth between random knots `wave` pixels apart.
function noise(random: () => number, length: number, wave: number) {
  const knots = Array.from({ length: Math.ceil(length / wave) + 2 }, () => random() * 2 - 1)
  return (d: number) => {
    const i = Math.floor(d / wave)
    const t = d / wave - i
    return lerp(knots[i], knots[i + 1], t * t * (3 - 2 * t))
  }
}

// Closed clockwise outline of a w×h sheet whose sides wander by `amp`.
function tornEdge(w: number, h: number, inset: number, amp: number, seed: number): Point[] {
  const random = rng(seed)
  const sides: [Point, Point, Point][] = [
    [[inset, inset], [w - inset, inset], [0, 1]],
    [[w - inset, inset], [w - inset, h - inset], [-1, 0]],
    [[w - inset, h - inset], [inset, h - inset], [0, -1]],
    [[inset, h - inset], [inset, inset], [1, 0]],
  ]
  return sides.flatMap(([from, to, normal]) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    const slow = noise(random, length, 90)
    const mid = noise(random, length, 24)
    const fast = noise(random, length, 6)
    const steps = Math.max(2, Math.round(length / 5))
    return Array.from({ length: steps }, (_, i): Point => {
      const t = i / steps
      const d = t * length
      const off = amp * (slow(d) + mid(d) * 0.5 + fast(d) * 0.28)
      return [lerp(from[0], to[0], t) + normal[0] * off, lerp(from[1], to[1], t) + normal[1] * off]
    })
  })
}

const toPath = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`

export function paperPaths(w: number, h: number, seed: number) {
  const scale = Math.min(1, Math.max(0.55, Math.min(w, h) / 320))
  return {
    outer: toPath(tornEdge(w, h, 3, 3 * scale, seed)),
    inner: toPath(tornEdge(w, h, 11 * scale, 4.5 * scale, seed + 77)),
  }
}

let grainTile: HTMLCanvasElement | undefined
export function grain() {
  if (grainTile) return grainTile
  const tile = document.createElement('canvas')
  tile.width = tile.height = 192
  const ctx = tile.getContext('2d')!
  const image = ctx.createImageData(192, 192)
  const random = rng(11)
  for (let i = 0; i < image.data.length; i += 4) {
    const dark = random() < 0.55
    image.data[i] = image.data[i + 1] = image.data[i + 2] = dark ? 40 : 255
    image.data[i + 3] = random() * 26
  }
  ctx.putImageData(image, 0, 0)
  grainTile = tile
  return tile
}

export function drawPaper(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  { tone, seed, dots }: { tone: Tone; seed: number; dots?: boolean },
) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round((w + PAD * 2) * dpr)
  canvas.height = Math.round((h + PAD * 2) * dpr)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(dpr, dpr)
  ctx.translate(PAD, PAD)

  const paths = paperPaths(w, h, seed)
  const outer = new Path2D(paths.outer)
  const inner = tone === 'vellum' ? outer : new Path2D(paths.inner)

  ctx.save()
  ctx.shadowColor = tone === 'vellum' ? 'rgba(30,28,70,.14)' : 'rgba(30,28,70,.3)'
  ctx.shadowBlur = 20 * dpr
  ctx.shadowOffsetY = 9 * dpr
  ctx.fillStyle = tone === 'vellum' ? FILL.vellum : '#fff'
  ctx.fill(outer)
  ctx.restore()

  if (tone !== 'vellum') {
    ctx.fillStyle = FILL[tone]
    ctx.fill(inner)
  }

  ctx.clip(inner)
  const random = rng(seed + 5)
  const mark = tone === 'ink' ? '255,255,255' : '40,36,60'

  // Soft blotches, then pulp fibres, then grain.
  for (let i = 0; i < (w * h) / 26000; i++) {
    const x = random() * w
    const y = random() * h
    const r = 16 + random() * 46
    const blot = ctx.createRadialGradient(x, y, 0, x, y, r)
    blot.addColorStop(0, `rgba(${mark},.022)`)
    blot.addColorStop(1, `rgba(${mark},0)`)
    ctx.fillStyle = blot
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  ctx.lineWidth = 0.6
  ctx.strokeStyle = `rgba(${mark},.1)`
  ctx.beginPath()
  for (let i = 0; i < (w * h) / 2600; i++) {
    const x = random() * w
    const y = random() * h
    const bend = () => (random() - 0.5) * 22
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + bend(), y + bend(), x + bend(), y + bend())
  }
  ctx.stroke()
  if (dots) {
    ctx.fillStyle = 'rgba(40,36,60,.2)'
    ctx.beginPath()
    for (let y = 22; y < h; y += 22) {
      for (let x = 22; x < w; x += 22) {
        ctx.moveTo(x + 1, y)
        ctx.arc(x, y, 1, 0, Math.PI * 2)
      }
    }
    ctx.fill()
  }
  const texture = ctx.createPattern(grain(), 'repeat')
  if (texture) {
    ctx.fillStyle = texture
    ctx.fillRect(0, 0, w, h)
  }
}
