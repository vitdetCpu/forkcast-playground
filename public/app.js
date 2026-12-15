const form = document.getElementById('form');
const list = document.getElementById('messages');
const darkToggle = document.getElementById('dark-toggle');
const countEl = document.getElementById('count');

// Dark mode toggle
(function () {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  darkToggle.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀' : '☾';
})();

darkToggle.addEventListener('click', () => {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  if (isDark) {
    html.removeAttribute('data-theme');
    localStorage.setItem('theme', '');
    darkToggle.textContent = '☾';
  } else {
    html.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    darkToggle.textContent = '☀';
  }
});

let prevLen = 0;

async function refresh() {
  const res = await fetch('/api/messages');
  const messages = await res.json();
  countEl.textContent = messages.length ? `${messages.length} message${messages.length === 1 ? '' : 's'}` : '';
  list.replaceChildren();
  for (const m of messages.slice().reverse()) {
    const li = document.createElement('li');
    const who = document.createElement('strong');
    who.textContent = m.name;
    const body = document.createElement('p');
    body.textContent = m.text;
    li.append(who, body);
    list.append(li);
  }
}

function tick() {
  const len = list.children.length;
  if (len > prevLen) {
    countEl.textContent = `${prevLen + len} messages`;
    setTimeout(() => refresh(), 1500);
  } else if (len === 0 && prevLen > 0) {
    setTimeout(tick, 2000);
  } else {
    countEl.textContent = `${prevLen} messages`;
    setTimeout(tick, 4000);
  }
  prevLen = Math.max(prevLen, list.children.length);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const text = document.getElementById('text').value;
  await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, text }),
  });
  document.getElementById('text').value = '';
  refresh();
});

refresh();
tick();
