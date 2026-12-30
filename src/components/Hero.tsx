import Paper from './Paper'
import { contact } from '../data/content'

export default function Hero() {
  return (
    <section data-sec="hero" id="top" className="sec sec-hero">
      <span id="about" data-nav-target className="rest" />
      <div data-stage className="stage">
        <div data-hero-title className="hero-title">
          <h1>Alex Rădulescu</h1>
          <p>DevOps and software engineer, Timișoara</p>
        </div>

        <div data-hero-paper="verm" data-rot="5" className="sheet hero-verm">
          <Paper tone="verm" seed={3} />
        </div>
        <div data-hero-paper="ink" data-rot="4" className="sheet hero-ink">
          <Paper tone="ink" seed={8}>
            <p className="hero-prompt" aria-hidden="true">
              <span>alex@portfolio:~$</span> whoami<i />
            </p>
          </Paper>
        </div>
        <div data-hero-paper="dots" data-rot="-5" className="sheet hero-dots">
          <Paper tone="cream" seed={14} dots />
        </div>
        <div data-hero-paper="photo" data-rot="-4" className="sheet hero-photo">
          <Paper
            tone="cream"
            seed={21}
            media={
              <img
                src="/assets/alex.jpg"
                alt="Alex Rădulescu in a dark suit, leaning on a stone balustrade in an autumn garden"
                width={998}
                height={1534}
                fetchPriority="high"
              />
            }
          />
        </div>
        <div data-hero-paper="vellum" data-rot="4" className="sheet hero-vellum">
          <Paper tone="vellum" seed={30}>
            <div className="vellum-text">
              <p>
                I work in DevOps at Porsche Engineering and take on freelance projects: websites, online shops, AI tools
                and cloud setup.
              </p>
              <span aria-hidden="true">Software</span>
            </div>
          </Paper>
        </div>
        <p data-scroll-cue className="scroll-cue" aria-hidden="true">
          Scroll
        </p>

        <div data-about className="about">
          <h2 className="sr-only">About</h2>
          <div className="about-dots" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} data-anchor={`about-${i}`} className="dot" />
            ))}
          </div>
          <p className="about-lead">
            Hi, I’m Alex. I’m 20, I study Computer Engineering in Timișoara, and I work on cloud infrastructure as a
            DevOps intern at Porsche Engineering.
          </p>
          <p>
            I’ve spent the last two years building things instead of talking about them. I like hard backend and
            infrastructure problems, clean data, and interfaces that don’t waste people’s time.
          </p>
          <a href={contact.cv} download="CV-Alex-Radulescu.pdf" className="pill">
            Download my CV
          </a>
        </div>
      </div>
    </section>
  )
}
