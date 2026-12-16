import { useState } from 'react'
import seed from './messages.json'

// No backend: seed messages ship with the app, new ones are kept in this browser.
const STORAGE_KEY = 'guestbook-messages'

function loadMessages() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(saved)) return saved
  } catch {
    // fall back to the seed
  }
  return seed
}

export default function App() {
  const [messages, setMessages] = useState(loadMessages)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [dark, setDark] = useState(() => localStorage.getItem('guestbook-dark') === 'true')
  const [burst, setBurst] = useState(0)

  function sign(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    setBurst((b) => b + 1)
    setTimeout(() => setBurst(0), 1500)
    const next = [{ name: name.trim() || 'anon', text: body, at: Date.now() }, ...messages].slice(0, 200)
    setMessages(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setText('')
  }

  function toggle() {
    setDark((d) => !d)
    document.documentElement.dataset.theme = dark ? '' : 'dark'
  }

  return (
    <main className="page">
      <header>
        <h1>Hackathon Guestbook</h1>
        <p className="sub">Leave a note for the builders in the room.</p>
        <button className="toggle-dark" onClick={toggle} aria-label="Toggle dark mode">{dark ? '☀️' : '🌙'}</button>
      </header>
      <form className="sign" onSubmit={sign}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={40} />
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Say something" maxLength={280} required />
        <button type="submit">Sign the guestbook</button>
      </form>

      <ul className="messages">
        {messages.map((m) => (
          <li key={`${m.at}-${m.name}`}>
            <strong>{m.name}</strong>
            <p>{m.text}</p>
          </li>
        ))}
      </ul>

      {burst > 0 && (
        <div className="confetti-container">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="confetti"
              style={{
                '--cx': (Math.random() - 0.5) * 300,
                '--cy': -(Math.random() * 350 + 80),
                delay: `${Math.random() * 0.2}s`,
                size: `${6 + Math.random() * 6}px`,
                color: ['#ff7b0e', '#ffd700', '#0ea5e9', '#f43f5e', '#a855f7', '#34d399'][i % 6],
              }}
            />
          ))}
        </div>
      )}
    </main>
  )
}
