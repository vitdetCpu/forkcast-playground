import { useState, useEffect } from 'react'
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
  const [confettiKey, setConfettiKey] = useState(0)
  const [dark, setDark] = useState(false)

  const COLORS = ['#ef4443','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ec4899','#06b6d4']

  function triggerConfetti() {
    setConfettiKey((k) => k + 1)
  }

  function sign(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    const next = [{ name: name.trim() || 'anon', text: body, at: Date.now() }, ...messages].slice(0, 200)
    setMessages(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setText('')
    triggerConfetti()
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <main className="page">
      {confettiKey > 0 && (
        <div className="confetti-container" key={confettiKey}>
          {Array.from({ length: 30 }).map((_, i) => (
            <span
              key={i}
              style={{
                left: Math.random() * 100 + 'vw',
                background: COLORS[i % COLORS.length],
                animationDelay: (Math.random() * 0.5) + 's',
                width: (6 + Math.random() * 6) + 'px',
                height: (6 + Math.random() * 6) + 'px',
              }}
            />
          ))}
        </div>
      )}

      <header>
        <div>
          <h1>Hackathon Guestbook</h1>
          <p className="sub">Leave a note for the builders in the room.</p>
        </div>
        <button className="dark-toggle" onClick={() => setDark((d) => !d)} aria-label="Toggle dark mode">
          {dark ? '☀️' : '🌙'}
        </button>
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
    </main>
  )
}
