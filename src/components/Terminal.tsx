import { useEffect, useRef, useState } from 'react'
import { awards, contact, projects, skills } from '../data/content'

interface TermLine {
  text: string
  color: string
}

const line = (text: string, color = '#efece2'): TermLine => ({ text, color })

const WELCOME = line('Welcome to alexOS v1.0 — type `help` to see commands.', '#a3a1ad')

// Everything factual comes from content.ts so the terminal can't drift from the page.
const RESPONSES: Record<string, TermLine[]> = {
  help: [
    line('Available commands:', '#a3a1ad'),
    line('  whoami       — who is this guy'),
    line('  projects     — things I shipped'),
    line('  stack        — tech I use daily'),
    line('  awards       — trophy shelf'),
    line('  contact      — reach me'),
    line('  cv           — grab the PDF'),
    line('  clear        — wipe the screen'),
    line('  sudo hire-me — do it'),
  ],
  whoami: [
    line('Alexandru-Marius Rădulescu. 20. DevOps & software engineer, Timișoara.'),
    line('Cloud infra + full-stack. Currently: DevOps intern @ Porsche Engineering.'),
    line(contact.availability + '.'),
  ],
  projects: projects.map((p) => {
    const url = p.link ?? p.repo
    return line(`${p.name.padEnd(18)} ${p.sub}${url ? `  ${url}` : ''}`)
  }),
  stack: skills.map((group) => line(`${group.word.padEnd(6)} ${group.items.join(' · ')}`)),
  awards: awards.map((award) => line(`${award.year}  ${award.title}`)),
  contact: [
    line(`email:    ${contact.email}`),
    line(`phone:    ${contact.phoneDisplay}`),
    line(`github:   ${contact.github.replace('https://', '')}`),
    line(`linkedin: ${decodeURI(contact.linkedin).replace('https://www.linkedin.com', '')}`),
  ],
  cv: [line(`Opening ${contact.cv.split('/').pop()} ...`, '#efc765')],
  'sudo hire-me': [
    line('[sudo] password for you: ********', '#a3a1ad'),
    line('Access granted.', '#efc765'),
    line(`Write to ${contact.email}`),
    line('Open your mail app now? [y/N]', '#efc765'),
  ],
}
RESPONSES.ls = RESPONSES.help

export default function Terminal() {
  const [lines, setLines] = useState<TermLine[]>([WELCOME])
  const [value, setValue] = useState('')
  // Set after `sudo hire-me`: the next input answers the y/N prompt instead of running a command.
  const [confirmingMail, setConfirmingMail] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const body = bodyRef.current
    if (body) body.scrollTop = body.scrollHeight
  }, [lines])

  const runCommand = (cmd: string) => {
    const c = cmd.trim().toLowerCase()
    const echo = line('alex@portfolio:~$ ' + cmd, '#efc765')
    setValue('')

    if (confirmingMail) {
      setConfirmingMail(false)
      const yes = c === 'y' || c === 'yes'
      if (yes) window.location.href = `mailto:${contact.email}?subject=You%27re%20hired`
      setLines((prev) => [
        ...prev,
        echo,
        yes ? line('Opening your mail app ...', '#efc765') : line('No problem. The address above is all yours.', '#a3a1ad'),
      ])
      return
    }
    if (c === 'clear') {
      setLines([])
      return
    }
    if (c === 'cv') window.open(contact.cv, '_blank', 'noopener')
    if (c === 'sudo hire-me') setConfirmingMail(true)
    const response = RESPONSES[c] ?? (c ? [line(`command not found: ${c} — try \`help\``, '#ff8a66')] : [])
    setLines((prev) => [...prev, echo, ...response])
  }

  return (
    <div id="terminal" role="group" aria-label="Terminal" className="terminal">
      <div ref={bodyRef} onClick={() => inputRef.current?.focus()} className="terminal-body">
        <div role="log" aria-live="polite" aria-label="Terminal output">
          {lines.map((termLine, i) => (
            <div key={i} className="whitespace-pre-wrap break-words" style={{ color: termLine.color }}>
              {termLine.text}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="terminal-prompt">
            alex@portfolio:~$
          </span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runCommand(value)
            }}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="none"
            enterKeyHint="send"
            aria-label={confirmingMail ? 'Open your mail app? Type y or n' : 'Terminal command, type help for a list'}
          />
        </div>
      </div>
    </div>
  )
}
