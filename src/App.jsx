import { useRef, useState } from 'react'
import seed from './messages.json'

// No backend: seed messages ship with the app, new ones are kept in this browser.
const STORAGE_KEY = 'guestbook-messages'

const CONFETTI_COLORS = ['#ff4d6d', '#ffb703', '#4cc9f0', '#8ac926', '#b5179e', '#4361ee']

// One batch of pieces, each with its own fall time, drift and spin.
function makeConfetti() {
  return Array.from({ length: 48 }, (_, i) => ({
    id: `${Date.now()}-${i}`,
    left: Math.random() * 100,
    delay: Math.random() * 0.3,
    duration: 1.1 + Math.random() * 0.9,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: 6 + Math.random() * 6,
    drift: (Math.random() - 0.5) * 180,
    spin: 360 + Math.random() * 720,
  }))
}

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
  const [confetti, setConfetti] = useState([])
  const timer = useRef(null)

  function sign(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    const next = [{ name: name.trim() || 'anon', text: body, at: Date.now() }, ...messages].slice(0, 200)
    setMessages(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setText('')

    setConfetti(makeConfetti())
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setConfetti([]), 2400)
  }

  return (
    <main className="page">
      <div className="confetti" aria-hidden="true">
        {confetti.map((p) => (
          <span
            key={p.id}
            className="confetti-piece"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 0.5,
              background: p.color,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
              '--spin': `${p.spin}deg`,
            }}
          />
        ))}
      </div>

      <header>
        <h1>Hackathon Guestbook</h1>
        <p className="sub">Leave a note for the builders in the room.</p>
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
