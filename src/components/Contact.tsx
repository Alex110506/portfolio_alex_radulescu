import EmailCopy from './EmailCopy'
import Paper from './Paper'
import Terminal from './Terminal'
import { contact } from '../data/content'

export default function Contact() {
  return (
    <section data-sec="contact" id="contact" data-nav-target className="sec-contact" aria-labelledby="contact-title">
      <div className="contact-top">
        <p className="wordmark" aria-hidden="true">
          alexr<i data-anchor="contact" className="dot" />codes
        </p>
        <h2 id="contact-title">Got a hard problem?</h2>
        <p>I’m open to freelance projects, in Timișoara or remote.</p>
        <EmailCopy />
        <ul className="contact-links">
          <li>
            <a href={contact.cv} download="CV-Alex-Radulescu.pdf" className="link">
              Download my CV
            </a>
          </li>
          <li>
            <a href={contact.github} target="_blank" rel="noopener noreferrer" className="link">
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="link">
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={`tel:${contact.phone}`} className="link">
              {contact.phoneDisplay}
            </a>
          </li>
        </ul>
      </div>
      <div className="contact-papers">
        <div className="sheet end-verm" style={{ transform: 'rotate(4deg)' }}>
          <Paper tone="verm" seed={501} />
        </div>
        <div className="sheet end-dots" style={{ transform: 'rotate(-3deg)' }}>
          <Paper tone="cream" seed={502} dots />
        </div>
        <div className="sheet end-ink" style={{ transform: 'rotate(-1deg)' }}>
          <Paper tone="ink" seed={503}>
            <Terminal />
          </Paper>
        </div>
      </div>
    </section>
  )
}
