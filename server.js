const express = require('express');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { rateLimit } = require('express-rate-limit');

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

const limiter = rateLimit({ windowMs: 60 * 1000, max: 10 });

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Validate host as a proper hostname or IP — no shell meta chars allowed
function validHost(h) {
  if (!h || typeof h !== 'string') return false;
  // plain IPv4 / IPv6 / dot-hyphen label hostname
  return /^(?:\d{1,3}\.){3}\d{1,3}$|^\[[0-9a-fA-F:]+\]$|^[a-zA-Z0-9]([a-zA-Z0-9\-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]*[a-zA-Z0-9])?)*$/.test(h);
}

app.get('/api/ping', limiter, (req, res) => {
  const host = req.query.host;
  if (!validHost(host)) return res.status(400).json({ error: 'invalid host' });
  execFile('ping', ['-c', '3', '-W', '2', host], { timeout: 10000 }, (err, stdout) => {
    if (err) return res.json({ host, output: err.message || 'ping failed' });
    res.json({ host, output: stdout });
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`guestbook listening on :${PORT}`);
});
