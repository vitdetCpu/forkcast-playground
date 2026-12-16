import { useEffect, useMemo, useState } from 'react'
import seed from './messages.json'

// No backend: seed messages ship with the app, new ones are kept in this browser.
const STORAGE_KEY = 'guestbook-messages'
const THEME_KEY = 'guestbook-theme'

// 15 x 11 tile map. '#' is wall, '.' is walkable floor.
const MAP = [
  '###############',
  '#.............#',
  '#.###.###.###.#',
  '#.#.......#...#',
  '#.#.#####.#.#.#',
  '#...#...#...#.#',
  '#.#.#.#.#####.#',
  '#.#...#.......#',
  '#.#####.#####.#',
  '#.............#',
  '###############',
]

const FLOOR = []
MAP.forEach((row, y) => {
  ;[...row].forEach((ch, x) => {
    if (ch === '.') FLOOR.push({ x, y })
  })
})

const tileKey = (x, y) => `${x},${y}`
const noteKey = (m) => `${m.at}-${m.name}`

function loadMessages() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(saved)) return saved
  } catch {
    // fall back to the seed
  }
  return seed
}

// Give a note a stable tile of its own, spreading notes around the map.
function tileFor(id, taken) {
  let h = 7
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973
  for (let i = 0; i < FLOOR.length; i++) {
    const t = FLOOR[(h + i * 13) % FLOOR.length]
    if (!taken.has(tileKey(t.x, t.y))) return t
  }
  return FLOOR[h % FLOOR.length]
}

const KEYS = {
  arrowup: [0, -1],
  arrowdown: [0, 1],
  arrowleft: [-1, 0],
  arrowright: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
}

export default function App() {
  const [messages, setMessages] = useState(loadMessages)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [player, setPlayer] = useState({ x: 7, y: 9 })
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return saved === 'dark'
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  })

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
  }, [dark])

  // tile ("x,y") -> message
  const notes = useMemo(() => {
    const taken = new Set()
    const byTile = new Map()
    messages.forEach((m) => {
      const t = tileFor(noteKey(m), taken)
      taken.add(tileKey(t.x, t.y))
      byTile.set(tileKey(t.x, t.y), m)
    })
    return byTile
  }, [messages])

  const nearby = useMemo(() => {
    const out = []
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const m = notes.get(tileKey(player.x + dx, player.y + dy))
        if (m) out.push(m)
      }
    }
    return out
  }, [notes, player])

  function step(dx, dy) {
    setPlayer((p) => (MAP[p.y + dy]?.[p.x + dx] === '.' ? { x: p.x + dx, y: p.y + dy } : p))
  }

  useEffect(() => {
    function onKey(e) {
      // let people type in the form without walking around
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const dir = KEYS[e.key.toLowerCase()]
      if (!dir) return
      e.preventDefault()
      step(dir[0], dir[1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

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
    <main className="page">
      <button
        type="button"
        className="theme-toggle"
        onClick={() => setDark((d) => !d)}
        aria-pressed={dark}
        title="Toggle dark mode"
      >
        {dark ? '☀️ Light' : '🌙 Dark'}
      </button>

      <header>
        <h1>Hackathon Guestbook</h1>
        <p className="sub">Walk the floor with arrow keys or WASD. Step next to a note to read it.</p>
      </header>

      <div className="stage">
        <div className="world" role="img" aria-label={`Map. You are standing at ${player.x}, ${player.y}.`}>
          {MAP.map((row, y) =>
            [...row].map((ch, x) => {
              const here = player.x === x && player.y === y
              const note = notes.get(tileKey(x, y))
              return (
                <div
                  key={tileKey(x, y)}
                  className={`tile ${ch === '#' ? 'wall' : 'floor'}${here ? ' player' : ''}`}
                  title={note ? `${note.name}: ${note.text}` : undefined}
                >
                  {here ? '🧑' : note ? '📝' : ''}
                </div>
              )
            })
          )}
        </div>

        <div className="dpad">
          <button type="button" onClick={() => step(0, -1)} aria-label="Walk up">▲</button>
          <button type="button" onClick={() => step(-1, 0)} aria-label="Walk left">◀</button>
          <button type="button" onClick={() => step(1, 0)} aria-label="Walk right">▶</button>
          <button type="button" onClick={() => step(0, 1)} aria-label="Walk down">▼</button>
        </div>
      </div>

      <section className="reader">
        <h2>{nearby.length === 1 ? 'Note here' : 'Notes nearby'}</h2>
        {nearby.length === 0 ? (
          <p className="hint">Nothing on this tile — walk to a 📝 to read one, or leave your own below.</p>
        ) : (
          <ul className="messages">
            {nearby.map((m) => (
              <li key={noteKey(m)}>
                <strong>{m.name}</strong>
                <p>{m.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form className="sign" onSubmit={sign}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={40} />
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Say something" maxLength={280} required />
        <button type="submit">Leave a note on the map</button>
      </form>
    </main>
  )
}
