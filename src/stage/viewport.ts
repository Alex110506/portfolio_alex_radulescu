// Some in-app browsers (the Google app, for one) resize the whole web view when their toolbar
// slides in or out, which changes svh and lvh mid-scroll. Every pinned section is several
// screens tall, so the page would change length under the reader's finger and skip ahead.
// On touch screens this measures the height once and holds it until the screen really changes.

const TOOLBAR = 0.25 // The largest share of the height a browser toolbar takes.

const typing = () => {
  const node = document.activeElement
  return node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement
}

/** Keeps the --svh, --lvh and --len custom properties up to date, and calls back when one changes. */
export function holdViewport(onChange: () => void) {
  const root = document.documentElement
  const touch = window.matchMedia('(pointer: coarse)')
  const probe = (height: string) => {
    const node = document.createElement('div')
    node.style.cssText = `position:fixed;top:0;left:0;width:100%;height:${height};visibility:hidden;pointer-events:none;z-index:-1`
    document.body.append(node)
    return node
  }
  const smallProbe = probe('100svh')
  const largeProbe = probe('100lvh')

  let width = 0
  let small = 0 // What pinned stages are sized by: the shortest view, so nothing hides under a toolbar.
  let large = 0 // What the backdrop is sized by: the tallest view, so it always covers the screen.
  let length = 0 // What the scroll distance is based on. Never follows the toolbar.

  function update() {
    const w = smallProbe.offsetWidth
    const s = smallProbe.offsetHeight
    const l = largeProbe.offsetHeight
    if (!w || !s) return
    const before = `${small} ${large} ${length}`
    if (touch.matches && w === width) {
      // The on-screen keyboard is not a new screen size.
      if (s < small && typing()) return
      if (Math.abs(s - length) <= length * TOOLBAR) {
        small = Math.min(small, s)
        large = Math.max(large, l)
      } else {
        small = length = s
        large = l
      }
    } else {
      width = w
      small = length = s
      large = l
    }
    if (before === `${small} ${large} ${length}`) return
    root.style.setProperty('--svh', `${small / 100}px`)
    root.style.setProperty('--lvh', `${large / 100}px`)
    root.style.setProperty('--len', `${length / 100}px`)
    root.classList.toggle('is-short', small <= 720)
    root.classList.toggle('is-tiny', small <= 580)
    onChange()
  }

  update()
  const observer = new ResizeObserver(update)
  observer.observe(smallProbe)
  observer.observe(largeProbe)

  return () => {
    observer.disconnect()
    smallProbe.remove()
    largeProbe.remove()
  }
}
