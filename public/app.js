const form = document.getElementById('form');
const list = document.getElementById('messages');
const darkToggle = document.getElementById('dark-toggle');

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

async function refresh() {
  const res = await fetch('/api/messages');
  const messages = await res.json();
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
