import { useEffect, useRef } from 'react'
import { drawCloud } from '../stage/cloud'

export default function Cloud({ seed, width, className }: { seed: number; width: number; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (ref.current) drawCloud(ref.current, width, Math.round(width * 0.62), seed)
  }, [seed, width])
  return <canvas ref={ref} data-cloud aria-hidden="true" className={`cloud ${className}`} />
}
