import { useState, useEffect } from 'react'
import seed from './messages.json'

// No backend: seed messages ship with the app, new ones are kept in this browser.
const STORAGE_KEY = 'guestbook-messages'
const THEME_KEY = 'guestbook-theme'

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
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem(THEME_KEY) === 'dark' } catch { return false }
  })

  useEffect(() => {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
  }, [dark])

  function sign(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    const next = [{ name: name.trim() || 'anon', text: body, at: Date.now() }, ...messages].slice(0, 200)
    setMessages(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setText('')
  }

  return (
    <main className={`page${dark ? ' dark' : ''}`}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Hackathon Guestbook</h1>
          <p className="sub">Leave a note for the builders in the room.</p>
        </div>
        <button
          className="theme-toggle"
          onClick={() => setDark(d => !d)}
          aria-label="Toggle dark mode"
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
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
