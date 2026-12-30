const links = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'path', label: 'Path' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

export default function Nav({ active, night }: { active: string; night: boolean }) {
  return (
    <header data-nav className={`nav ${night ? 'is-night' : ''}`}>
      <a href="#top" className="nav-home">
        alexr.codes
      </a>
      <nav aria-label="Primary" className="nav-links">
        {links.map((link) => (
          <a key={link.id} href={`#${link.id}`} aria-current={active === link.id ? 'location' : undefined}>
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
