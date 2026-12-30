import { clamp, rng } from './math'

// A cloud printed as halftone: dot size follows the density of a few overlapping puffs.
export function drawCloud(canvas: HTMLCanvasElement, w: number, h: number, seed: number) {
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const random = rng(seed)
  const puffs = [
    { x: 0.5, y: 0.6, rx: 0.4, ry: 0.27 },
    { x: 0.27 + random() * 0.08, y: 0.48, rx: 0.2, ry: 0.27 },
    { x: 0.42 + random() * 0.14, y: 0.32 + random() * 0.06, rx: 0.2, ry: 0.27 },
    { x: 0.66 + random() * 0.08, y: 0.45, rx: 0.2, ry: 0.27 },
    { x: 0.5 + random() * 0.12, y: 0.76, rx: 0.22, ry: 0.16 },
  ]
  const cell = 6
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  for (let y = cell; y < h; y += cell) {
    for (let x = cell; x < w; x += cell) {
      let density = 0
      for (const p of puffs) {
        const d = ((x / w - p.x) / p.rx) ** 2 + ((y / h - p.y) / p.ry) ** 2
        density += clamp((1.15 - d) * 1.5)
      }
      const r = cell * 0.62 * clamp(density)
      if (r < 0.4) continue
      ctx.moveTo(x + r, y)
      ctx.arc(x, y, r, 0, Math.PI * 2)
    }
  }
  ctx.fill()
}
