import { useEffect, useRef, useState } from 'react'
import { contact } from '../data/content'

type Status = 'idle' | 'copied' | 'failed'

// The address is always visible as text: mailto alone fails silently for anyone on webmail.
export default function EmailCopy() {
  const [status, setStatus] = useState<Status>('idle')
  const emailRef = useRef<HTMLAnchorElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setStatus('copied')
    } catch {
      // Clipboard API can be blocked (insecure context, permissions policy). Select the
      // text, try the legacy copy command, and if that fails too ⌘C / Ctrl+C still works.
      if (emailRef.current) window.getSelection()?.selectAllChildren(emailRef.current)
      setStatus(document.execCommand('copy') ? 'copied' : 'failed')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus('idle'), 4000)
  }

  return (
    <div className="email">
      <a ref={emailRef} href={`mailto:${contact.email}`}>
        {contact.email}
      </a>
      <button type="button" onClick={copy} className="pill">
        {status === 'copied' ? 'Copied' : 'Copy email address'}
      </button>
      <p aria-live="polite">
        {status === 'copied' && 'Email address copied. Paste it into your mail app.'}
        {status === 'failed' && 'Couldn’t copy automatically. The address is selected: press ⌘C or Ctrl+C.'}
      </p>
    </div>
  )
}
