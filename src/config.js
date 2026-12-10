require('dotenv').config({ quiet: true });

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  dbPath: process.env.DB_PATH || './data/biblioteca.db',
  adminEmail: (process.env.ADMIN_EMAIL || '').toLowerCase(),
  openLibraryUrl: process.env.OPENLIBRARY_URL || 'https://openlibrary.org',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};

// Falla rápido si falta un secreto: nunca hay un valor por defecto inseguro.
if (!config.jwtSecret || config.jwtSecret.length < 16) {
  throw new Error('JWT_SECRET no está definido o es demasiado corto (mínimo 16 caracteres). Revisa tu archivo .env');
}

module.exports = config;
