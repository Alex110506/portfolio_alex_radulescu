import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { drawPaper, PAD, paperPaths } from '../stage/paper'
import type { Tone } from '../stage/paper'

interface PaperProps {
  tone: Tone
  seed: number
  dots?: boolean
  // A picture printed on the sheet, cropped to its torn edge.
  media?: ReactNode
  children?: ReactNode
}

// A torn sheet that fills its positioned parent.
export default function Paper({ tone, seed, dots, media, children }: PaperProps) {
  const boxRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [clip, setClip] = useState('')
  const printed = Boolean(media)

  useLayoutEffect(() => {
    const box = boxRef.current
    const canvas = canvasRef.current
    if (!box || !canvas) return
    let size = ''
    const draw = () => {
      const w = box.offsetWidth
      const h = box.offsetHeight
      if (!w || !h || size === `${w}x${h}`) return
      size = `${w}x${h}`
      drawPaper(canvas, w, h, { tone, seed, dots })
      if (printed) setClip(`path("${paperPaths(w, h, seed).inner}")`)
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(box)
    return () => observer.disconnect()
  }, [tone, seed, dots, printed])

  return (
    <>
      <span ref={boxRef} aria-hidden={!printed} className="absolute inset-0 block">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute max-w-none"
          style={{ left: -PAD, top: -PAD, width: `calc(100% + ${PAD * 2}px)`, height: `calc(100% + ${PAD * 2}px)` }}
        />
        {media && (
          <span className="absolute inset-0 block" style={{ clipPath: clip }}>
            {media}
          </span>
        )}
      </span>
      {children}
    </>
  )
}
