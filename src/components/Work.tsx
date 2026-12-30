import Paper from './Paper'
import { contact, projects } from '../data/content'
import type { Tone } from '../stage/paper'

// `dark` marks a dark screenshot, which is printed fainter to sit level with the light ones.
const SHEETS: { tone: Tone; dots?: boolean; rot: number; dark?: boolean }[] = [
  { tone: 'cream', dots: true, rot: -2, dark: true },
  { tone: 'verm', rot: 1.6, dark: true },
  { tone: 'cream', rot: -1.2 },
  { tone: 'sun', rot: 1.8 },
  { tone: 'cream', dots: true, rot: -1.6, dark: true },
]

export default function Work() {
  return (
    <section data-sec="work" className="sec sec-work" aria-labelledby="work-title">
      <span id="work" data-nav-target data-rest className="rest" />
      <div data-stage className="stage work-stage">
        <div data-work-intro className="work-intro">
          <h2 id="work-title">Selected work.</h2>
          <p>Three of these are live client sites.</p>
        </div>
        <ul className="work-grid">
          {projects.map((project, i) => (
            <li key={project.id}>
              <a href={`#work/${project.id}`} data-card={i} data-rot={SHEETS[i].rot} className="sheet card">
                <Paper
                  tone={SHEETS[i].tone}
                  dots={SHEETS[i].dots}
                  seed={50 + i * 9}
                  media={
                    // Decorative here: the case study shows the same screenshot with its description.
                    <img
                      src={`/assets/shots/${project.images[0].name}-960.jpg`}
                      alt=""
                      loading="lazy"
                      className={`card-shot ${SHEETS[i].dark ? 'is-dark' : ''}`}
                    />
                  }
                >
                  <span className="card-text">
                    <h3>
                      <i data-anchor={`work-${i}`} className="dot" aria-hidden="true" />
                      {project.name}
                    </h3>
                    <span className="card-sub">{project.sub}</span>
                    <span className="link">Read the case study</span>
                  </span>
                </Paper>
              </a>
            </li>
          ))}
          <li>
            <a
              href={contact.github}
              target="_blank"
              rel="noopener noreferrer"
              data-card={projects.length}
              data-rot="1.2"
              className="sheet card"
            >
              <Paper tone="vellum" seed={104}>
                <span className="card-text">
                  <h3>And the rest</h3>
                  <span className="card-sub">Smaller projects and experiments</span>
                  <span className="link">
                    Browse my GitHub<span className="sr-only"> (opens in a new tab)</span>
                  </span>
                </span>
              </Paper>
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
