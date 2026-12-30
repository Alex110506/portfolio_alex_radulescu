import { useEffect, useRef, useState } from 'react'
import Cloud from './Cloud'
import Paper from './Paper'
import { projects } from '../data/content'
import type { Project, ProjectImage } from '../data/content'

function Print({ shot, seed }: { shot: ProjectImage; seed: number }) {
  return (
    <Paper
      tone="cream"
      seed={seed}
      media={
        <img
          src={`/assets/shots/${shot.name}-960.jpg`}
          srcSet={`/assets/shots/${shot.name}-960.jpg 960w, /assets/shots/${shot.name}-1920.jpg 1920w`}
          sizes="(min-width: 900px) 46vw, 92vw"
          alt={shot.alt}
        />
      }
    />
  )
}

// Screenshots lie in a pile; clicking sends the top one to the bottom.
function Pile({ images }: { images: ProjectImage[] }) {
  const [top, setTop] = useState(0)
  const count = images.length
  const sheets = images.map((shot, i) => {
    const depth = (i - top + count) % count
    return (
      <span key={shot.name} className="sheet print" data-depth={depth} aria-hidden={depth > 0} style={{ zIndex: count - depth }}>
        <Print shot={shot} seed={200 + i * 13} />
      </span>
    )
  })
  if (count === 1) return <div className="pile">{sheets}</div>
  return (
    <div>
      <button type="button" className="pile" onClick={() => setTop((t) => (t + 1) % count)}>
        {sheets}
        <span className="sr-only">Show the next screenshot</span>
      </button>
      <p className="pile-hint" aria-hidden="true">
        Click to flip through
      </p>
    </div>
  )
}

function CaseStudy({ project }: { project: Project }) {
  const index = projects.indexOf(project)
  const next = projects[(index + 1) % projects.length]
  return (
    <div className="detail-grid">
      <div>
        <p className="detail-nav">
          <a href="#work" className="link">
            Back to all work
          </a>
          <a href={`#work/${next.id}`} className="link">
            Next: {next.name}
          </a>
        </p>
        <h2 id="detail-title" tabIndex={-1}>
          <i className="dot" aria-hidden="true" />
          {project.name}
        </h2>
        <p className="detail-lead">{project.result}</p>
        <dl>
          <div>
            <dt>What it is</dt>
            <dd>{project.sub}</dd>
          </div>
          <div>
            <dt>The problem</dt>
            <dd>{project.problem}</dd>
          </div>
          <div>
            <dt>How it’s built</dt>
            <dd>{project.solution}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{project.stack.join(', ')}</dd>
          </div>
        </dl>
        <p className="detail-actions">
          {project.link && (
            <a href={project.link} target="_blank" rel="noopener noreferrer" className="pill">
              Visit {new URL(project.link).hostname.replace('www.', '')}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {project.repo && (
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className="pill">
              See the code on GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </p>
      </div>
      <Pile images={project.images} />
    </div>
  )
}

// Opened by the URL (#work/itecify), so Back closes it and a case study can be shared as a link.
export default function ProjectDetail({ project }: { project: Project | undefined }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (project) {
      if (!dialog.open) dialog.showModal()
      dialog.scrollTop = 0
      dialog.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    } else if (dialog.open) {
      dialog.close()
    }
    document.documentElement.classList.toggle('is-locked', Boolean(project))
  }, [project])

  return (
    <dialog
      ref={ref}
      className="detail"
      aria-labelledby="detail-title"
      onCancel={(event) => {
        event.preventDefault()
        // Close in place: Escape leaves the page scrolled wherever the case study was opened from.
        window.history.pushState(null, '', window.location.pathname)
        window.dispatchEvent(new HashChangeEvent('hashchange'))
      }}
    >
      <Cloud seed={5} width={900} className="detail-cloud-a" />
      <Cloud seed={9} width={1000} className="detail-cloud-b" />
      {project && <CaseStudy key={project.id} project={project} />}
    </dialog>
  )
}
