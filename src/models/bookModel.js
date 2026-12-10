const db = require('../db');

module.exports = {
  create(userId, b) {
    const info = db
      .prepare(
        `INSERT INTO books (user_id, title, author, year, cover_url, olid, status, rating, notes)
         VALUES (@userId, @title, @author, @year, @coverUrl, @olid, @status, @rating, @notes)`
      )
      .run({
        userId,
        title: b.title,
        author: b.author ?? '',
        year: b.year ?? null,
        coverUrl: b.coverUrl ?? null,
        olid: b.olid ?? null,
        status: b.status ?? 'por_leer',
        rating: b.rating ?? null,
        notes: b.notes ?? '',
      });
    return this.get(userId, info.lastInsertRowid);
  },

  list(userId, { status, q } = {}) {
    let sql = 'SELECT * FROM books WHERE user_id = ?';
    const params = [userId];
    if (status) { sql += ' AND status = ?'; params.push(status); }
    if (q) { sql += ' AND (title LIKE ? OR author LIKE ?)'; params.push(`%${q}%`, `%${q}%`); }
    return db.prepare(sql + ' ORDER BY created_at DESC, id DESC').all(...params);
  },

  // Siempre filtra por user_id: un usuario jamás ve libros de otro.
  get(userId, id) {
    return db.prepare('SELECT * FROM books WHERE id = ? AND user_id = ?').get(id, userId);
  },

  update(userId, id, changes) {
    const current = this.get(userId, id);
    if (!current) return undefined;
    const m = { ...current, ...changes };
    db.prepare(
      `UPDATE books SET title=@title, author=@author, year=@year, status=@status,
       rating=@rating, notes=@notes, updated_at=datetime('now') WHERE id=@id AND user_id=@userId`
    ).run({ ...m, id, userId });
    return this.get(userId, id);
  },

  remove(userId, id) {
    return db.prepare('DELETE FROM books WHERE id = ? AND user_id = ?').run(id, userId).changes > 0;
  },
};
