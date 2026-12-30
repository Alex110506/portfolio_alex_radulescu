import Paper from './Paper'
import { awards } from '../data/content'
import type { Tone } from '../stage/paper'

const TONES: Tone[] = ['verm', 'cream', 'cream', 'sun', 'cream', 'cream']
const PRINTS = ['itecify-1', 'interro', 'church-1', 'jade-2', 'masco-1']

export default function Awards() {
  return (
    <section data-sec="awards" className="sec sec-awards" aria-labelledby="awards-title">
      <span id="awards" data-nav-target data-rest className="rest" />
      <div data-stage className="stage awards-stage">
        <div className="night-head">
          <h2 id="awards-title">
            <i data-anchor="awards" className="dot" aria-hidden="true" />
            Hung up to keep
          </h2>
          <p>Olympiads through high school, then a hackathon win.</p>
        </div>
        <div data-back-track className="line line-back" aria-hidden="true">
          {PRINTS.map((name, i) => (
            <div key={name} className="hang" style={{ '--drop': `${[8, 22, 14, 26, 10][i]}px` } as React.CSSProperties}>
              <div data-note data-rot={[-2, 1.5, -1, 2, -1.5][i]} className="sheet back-print">
                <Paper tone="cream" seed={300 + i * 7} media={<img src={`/assets/shots/${name}-960.jpg`} alt="" loading="lazy" />} />
              </div>
            </div>
          ))}
        </div>
        <ul data-track className="line line-front">
          {awards.map((award, i) => {
            const [place, event] = award.title.split(' — ')
            return (
              <li key={award.title} className="hang" style={{ '--drop': `${[10, 34, 18, 40, 14, 30][i]}px` } as React.CSSProperties}>
                <div data-note data-rot={[-1.4, 1.2, -0.8, 1.6, -1.8, 1][i]} className="sheet note">
                  <Paper tone={TONES[i]} seed={400 + i * 17}>
                    <i className="pin" aria-hidden="true" />
                    <div className="note-text">
                      <p className="note-year">{award.year}</p>
                      <h3>{event.includes('/') ? event : place}</h3>
                      <p>{event.includes('/') ? place : event}</p>
                    </div>
                  </Paper>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
