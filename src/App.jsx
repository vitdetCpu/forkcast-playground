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
  const [dark, setDark] = useState(false)
  const [confetti, setConfetti] = useState([])

  function sign(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    const next = [{ name: name.trim() || 'anon', text: body, at: Date.now() }, ...messages].slice(0, 200)
    setMessages(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setText('')
    // fire confetti
    setConfetti(Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: ['#f472b6','#a78bfa','#34d399','#fbbf24','#60a5fa','#fb923c'][i % 6],
      w: 6 + Math.random() * 6,
      delay: Math.random() * 0.3,
      dur: 1.2 + Math.random() * 0.8,
    })))
    setTimeout(() => setConfetti([]), 2400)
  }

  return (
    <main className={dark ? 'page dark' : 'page'}>
      <header>
        <h1>Hackathon Guestbook</h1>
        <p className="sub">Leave a note for the builders in the room.</p>
      </header>

      <button className="toggle" onClick={() => setDark(d => !d)} title="Toggle dark mode">
        {dark ? '☀️' : '🌙'}
      </button>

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

      {confetti.length > 0 && (
        <div className="confetti-layer">
          {confetti.map(c => (
            <span
              key={c.id}
              className="confetti-piece"
              style={{
                left: `${c.x}%`,
                backgroundColor: c.color,
                width: c.w,
                height: c.w * 1.4,
                animationDelay: `${c.delay}s`,
                animationDuration: `${c.dur}s`,
              }}
            />
          ))}
        </div>
      )}
    </main>
  )
}
