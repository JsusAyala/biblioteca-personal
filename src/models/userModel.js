// Patrón Repository: todo el SQL de usuarios vive aquí.
// Se usan consultas parametrizadas (previene inyección SQL).
const db = require('../db');

const publicFields = 'id, name, email, role, created_at';

module.exports = {
  create({ name, email, passwordHash, role }) {
    const info = db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(name, email, passwordHash, role);
    return this.findById(info.lastInsertRowid);
  },
  findById(id) {
    return db.prepare(`SELECT ${publicFields} FROM users WHERE id = ?`).get(id);
  },
  findByEmailWithHash(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },
  list() {
    return db.prepare(`SELECT ${publicFields} FROM users ORDER BY id`).all();
  },
};
