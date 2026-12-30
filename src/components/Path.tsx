import { useState } from 'react'
import { milestones } from '../data/content'
import type { Milestone } from '../data/content'

// Star positions on the sky, in percent of the chart.
const STARS = [
  [2.5, 46], [14.5, 78], [27, 26], [40, 88], [53, 40], [66, 74], [79, 14], [91, 44],
]
const SEGMENTS = STARS.slice(1).map(([x, y], i) => [...STARS[i], x, y])

function Details({ item }: { item: Milestone }) {
  return (
    <>
      <p className="path-title">{item.title}</p>
      <ul>
        {item.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {item.caseStudy && (
        <a href={`#work/${item.caseStudy}`} className="link">
          Read the case study
        </a>
      )}
    </>
  )
}

export default function Path({ reached }: { reached: number }) {
  const [picked, setPicked] = useState<number | null>(null)
  const [seen, setSeen] = useState(reached)
  // Scrolling on to the next star takes over from whatever was picked.
  if (seen !== reached) {
    setSeen(reached)
    setPicked(null)
  }
  const active = picked ?? Math.max(0, reached)

  return (
    <section data-sec="path" className="sec sec-path" aria-labelledby="path-title">
      <span id="path" data-nav-target data-rest className="rest" />
      <div data-stage className="stage path-stage">
        <div className="night-head">
          <h2 id="path-title">
            <i data-anchor="path" className="dot" aria-hidden="true" />
            Along the way
          </h2>
          <p>Where I’ve studied and worked, one star at a time.</p>
        </div>
        <div className="chart">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {SEGMENTS.map(([x1, y1, x2, y2]) => (
              <line key={x1} data-line={`${x1} ${y1} ${x2} ${y2}`} x1={x1} y1={y1} x2={x1} y2={y1} />
            ))}
          </svg>
          <ol>
            {milestones.map((item, i) => (
              <li
                key={item.title}
                data-star={i}
                className={`star ${i === active ? 'is-active' : ''}`}
                style={{ '--x': `${STARS[i][0]}%`, '--y': `${STARS[i][1]}%` } as React.CSSProperties}
              >
                <button type="button" aria-pressed={i === active} onClick={() => setPicked(i)} onMouseEnter={() => setPicked(i)}>
                  <span className="star-when">{item.when}</span>
                  <span className="star-name">{item.name}</span>
                </button>
                <div className="star-details">
                  <Details item={item} />
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div data-path-detail className="path-detail" aria-live="polite">
          <Details key={active} item={milestones[active]} />
        </div>
      </div>
    </section>
  )
}
