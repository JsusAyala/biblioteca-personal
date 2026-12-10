// Integración con un servicio externo: Open Library (https://openlibrary.org/dev/docs/api/search)
// No requiere API key. El backend actúa como proxy: el navegador nunca llama directo al servicio.
const config = require('../config');
const { AppError } = require('../errors');

async function searchBooks(query, limit = 10) {
  const url = new URL('/search.json', config.openLibraryUrl);
  url.searchParams.set('q', query);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('fields', 'key,title,author_name,first_publish_year,cover_i');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000); // timeout para no colgar la API
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'BibliotecaPersonal/1.0 (proyecto academico)' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.docs || []).map((d) => ({
      olid: d.key,
      title: d.title,
      author: (d.author_name || []).slice(0, 3).join(', '),
      year: d.first_publish_year || null,
      coverUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
    }));
  } catch (err) {
    throw new AppError(502, 'El servicio externo Open Library no está disponible. Intenta de nuevo.');
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { searchBooks };
