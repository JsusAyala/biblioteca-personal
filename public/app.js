// Cliente SPA sin frameworks. Todo el contenido dinámico se inserta con textContent
// (nunca innerHTML) para evitar XSS.
const $ = (id) => document.getElementById(id);
const STATUS = { por_leer: 'Por leer', leyendo: 'Leyendo', leido: 'Leído' };
let token = sessionStorage.getItem('token');
let mode = 'login';

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { logout(); }
  if (!res.ok) {
    const extra = data.detalles ? ': ' + data.detalles.map((d) => d.mensaje).join(', ') : '';
    throw new Error((data.error || 'Error inesperado') + extra);
  }
  return data;
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  children.forEach((c) => node.append(c));
  return node;
}

/* ---------- Sesión ---------- */
function setMode(m) {
  mode = m;
  $('tab-login').classList.toggle('active', m === 'login');
  $('tab-register').classList.toggle('active', m === 'register');
  $('name-row').hidden = $('pass-hint').hidden = m === 'login';
  $('auth-submit').textContent = m === 'login' ? 'Entrar' : 'Crear cuenta';
  $('password').autocomplete = m === 'login' ? 'current-password' : 'new-password';
  $('auth-error').textContent = '';
}
$('tab-login').onclick = () => setMode('login');
$('tab-register').onclick = () => setMode('register');

$('auth-form').onsubmit = async (e) => {
  e.preventDefault();
  try {
    const body = { email: $('email').value, password: $('password').value };
    if (mode === 'register') body.name = $('name').value;
    const data = await api(`/auth/${mode}`, { method: 'POST', body });
    token = data.token;
    sessionStorage.setItem('token', token);
    $('auth-form').reset();
    showApp(data.user);
  } catch (err) { $('auth-error').textContent = err.message; }
};

function logout() {
  token = null;
  sessionStorage.removeItem('token');
  $('app-view').hidden = $('session').hidden = true;
  $('auth-view').hidden = false;
}
$('logout').onclick = logout;

async function showApp(user) {
  $('auth-view').hidden = true;
  $('app-view').hidden = $('session').hidden = false;
  $('who').textContent = user.name;
  loadBooks();
}

/* ---------- Estantería ---------- */
async function loadBooks() {
  const params = new URLSearchParams();
  if ($('filter-status').value) params.set('status', $('filter-status').value);
  if ($('filter-q').value.trim()) params.set('q', $('filter-q').value.trim());
  try {
    const { books } = await api(`/books?${params}`);
    $('shelf-error').textContent = '';
    renderBooks(books);
  } catch (err) { $('shelf-error').textContent = err.message; }
}

function renderBooks(books) {
  const ul = $('books');
  ul.replaceChildren();
  $('empty').hidden = books.length > 0;
  for (const b of books) {
    const select = el('select', { ariaLabel: 'Cambiar estado' });
    for (const [v, label] of Object.entries(STATUS)) select.append(el('option', { value: v, textContent: label, selected: v === b.status }));
    select.onchange = () => update(b.id, { status: select.value });

    const stars = el('span', { className: 'stars' });
    for (let i = 1; i <= 5; i++) {
      const s = el('button', { textContent: '★', title: `${i} de 5`, ariaLabel: `Calificar con ${i}` });
      if (b.rating && i <= b.rating) s.className = 'on';
      s.onclick = () => update(b.id, { rating: i });
      stars.append(s);
    }
    const del = el('button', { className: 'del', textContent: 'Quitar' });
    del.onclick = async () => { await api(`/books/${b.id}`, { method: 'DELETE' }).catch(showShelfError); loadBooks(); };

    const cover = b.cover_url ? el('img', { className: 'cover', src: b.cover_url, alt: '', loading: 'lazy' }) : el('div', { className: 'cover' });
    const meta = el('div', {}, el('strong', { textContent: b.title }), el('small', { textContent: [b.author, b.year].filter(Boolean).join(' · ') }));
    ul.append(el('li', { className: `st-${b.status}` }, el('span', { className: 'spine' }), cover, meta, el('div', { className: 'actions' }, stars, select, del)));
  }
}
const showShelfError = (err) => { $('shelf-error').textContent = err.message; };
async function update(id, changes) {
  await api(`/books/${id}`, { method: 'PUT', body: changes }).catch(showShelfError);
  loadBooks();
}
$('filter-status').onchange = loadBooks;
let t; $('filter-q').oninput = () => { clearTimeout(t); t = setTimeout(loadBooks, 300); };

/* ---------- Búsqueda externa y alta ---------- */
$('search-form').onsubmit = async (e) => {
  e.preventDefault();
  $('search-error').textContent = '';
  $('results').replaceChildren(el('li', { textContent: 'Buscando…' }));
  try {
    const { results } = await api(`/search?q=${encodeURIComponent($('search-q').value)}`);
    $('results').replaceChildren(...(results.length ? results.map(resultItem) : [el('li', { textContent: 'Sin resultados.' })]));
  } catch (err) { $('results').replaceChildren(); $('search-error').textContent = err.message; }
};

function resultItem(r) {
  const add = el('button', { className: 'ghost', textContent: 'Agregar' });
  add.onclick = async () => {
    try {
      await api('/books', { method: 'POST', body: { title: r.title, author: r.author, year: r.year, coverUrl: r.coverUrl, olid: r.olid } });
      add.textContent = 'Agregado'; add.disabled = true;
      loadBooks();
    } catch (err) { $('search-error').textContent = err.message; }
  };
  const img = r.coverUrl ? el('img', { src: r.coverUrl, alt: '', loading: 'lazy' }) : el('div', { className: 'cover' });
  return el('li', {}, img, el('div', {}, el('strong', { textContent: r.title }), el('small', { textContent: [r.author, r.year].filter(Boolean).join(' · ') })), add);
}

$('manual-form').onsubmit = async (e) => {
  e.preventDefault();
  try {
    await api('/books', { method: 'POST', body: { title: $('m-title').value, author: $('m-author').value } });
    e.target.reset(); loadBooks();
  } catch (err) { $('shelf-error').textContent = err.message; }
};

/* ---------- Arranque ---------- */
if (token) api('/auth/me').then((d) => showApp(d.user)).catch(logout);
