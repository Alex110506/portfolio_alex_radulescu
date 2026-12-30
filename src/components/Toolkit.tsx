import { skills } from '../data/content'

export default function Toolkit() {
  return (
    <section data-sec="toolkit" className="sec sec-toolkit" aria-labelledby="toolkit-title">
      <span id="toolkit" data-nav-target data-rest className="rest" />
      <div data-stage className="stage toolkit-stage">
        <p data-statement className="statement">
          <i data-anchor="statement" className="dot" aria-hidden="true" />
          <span>
            Not everything I build has a screen. <br />
            Some of it keeps the screens running.
          </span>
        </p>
        <div data-panel className="toolkit-panel">
          <h2 id="toolkit-title">
            <i data-anchor="panel" className="dot" aria-hidden="true" />
            Toolkit
          </h2>
          <p>
            These days that means Azure and Terraform at Porsche Engineering. Before that, Python pipelines moving up to
            13 million rows at Nokia, and scripts that bring services back up after a reboot.
          </p>
        </div>
        <ul className="words">
          {skills.map((group) => (
            <li key={group.word} className={`word-${group.word}`}>
              <h3 data-word={group.word} className="word">
                {group.word}
              </h3>
              <div data-caption className="word-caption">
                <p className="word-label">{group.label}</p>
                <p>{group.items.join(', ')}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
