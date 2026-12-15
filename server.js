const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, 'messages.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function load() {
  try {
    return JSON.parse(fs.readFileSync(DB, 'utf8'));
  } catch {
    return [];
  }
}

app.get('/api/messages', (req, res) => {
  res.json(load());
});

app.post('/api/messages', (req, res) => {
  const name = String(req.body.name || 'anon').slice(0, 40);
  const text = String(req.body.text || '').slice(0, 280);
  if (!text) return res.status(400).json({ error: 'text required' });
  const messages = load();
  messages.push({ name, text, at: Date.now() });
  fs.writeFileSync(DB, JSON.stringify(messages.slice(-200), null, 2));
  res.status(201).json({ ok: true });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`guestbook listening on :${PORT}`);
});
