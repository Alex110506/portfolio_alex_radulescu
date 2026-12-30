import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import Awards from './components/Awards'
import Cloud from './components/Cloud'
import Contact from './components/Contact'
import Hero from './components/Hero'
import Nav from './components/Nav'
import Path from './components/Path'
import ProjectDetail from './components/ProjectDetail'
import Toolkit from './components/Toolkit'
import Work from './components/Work'
import { projects } from './data/content'
import { startStage } from './stage/engine'
import { grain } from './stage/paper'

function useHash() {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener('hashchange', notify)
      return () => window.removeEventListener('hashchange', notify)
    },
    () => window.location.hash,
  )
}

export default function App() {
  const skyRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLCanvasElement>(null)
  const frontRef = useRef<HTMLCanvasElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [section, setSection] = useState('')
  const [night, setNight] = useState(false)
  const [star, setStar] = useState(-1)

  const hash = useHash()
  const project = projects.find((item) => hash === `#work/${item.id}`)

  useEffect(() => {
    document.documentElement.style.setProperty('--grain', `url(${grain().toDataURL()})`)
    return startStage({
      back: backRef.current!,
      front: frontRef.current!,
      sky: skyRef.current!,
      clouds: Array.from(document.querySelectorAll<HTMLElement>('.scene [data-cloud]')),
      progress: progressRef.current!,
      onSection: setSection,
      onNight: setNight,
      onStar: setStar,
    })
  }, [])

  return (
    <>
      <a href="#work" className="skip">
        Skip to my work
      </a>
      <div className="scene" aria-hidden="true">
        <div ref={skyRef} className="sky" />
        <Cloud seed={1} width={820} className="cloud-a" />
        <Cloud seed={2} width={760} className="cloud-b" />
        <Cloud seed={3} width={980} className="cloud-c" />
        <div className="grain" />
        <canvas ref={backRef} className="layer" />
      </div>
      <Nav active={section} night={night} />
      <div ref={progressRef} className={`progress ${night ? 'is-night' : ''}`} aria-hidden="true" />
      <main>
        <Hero />
        <Work />
        <Toolkit />
        <Path reached={star} />
        <Awards />
        <Contact />
      </main>
      <canvas ref={frontRef} className="layer layer-front" aria-hidden="true" />
      <ProjectDetail project={project} />
      <Analytics />
      <SpeedInsights />
    </>
  )
}
