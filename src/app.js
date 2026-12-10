const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const isProd = config.env === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1); // detrás de Nginx/Caddy/Render para que HTTPS e IP sean correctos

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'https://covers.openlibrary.org'],
        'upgrade-insecure-requests': isProd ? [] : null, // solo fuerza HTTPS en producción
      },
    },
    hsts: isProd, // HSTS únicamente en producción
  })
);
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '10kb' }));

// Redirige a HTTPS en producción (cuando el proxy indica que llegó por HTTP).
if (isProd) {
  app.use((req, res, next) => (req.secure ? next() : res.redirect(301, `https://${req.headers.host}${req.originalUrl}`)));
}

const skip = () => config.env === 'test';
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, skip,
  message: { error: 'Demasiados intentos. Espera 15 minutos.' } });
const apiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: true, legacyHeaders: false, skip });

app.get('/api/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/books', apiLimiter, require('./routes/books'));
app.use('/api/search', apiLimiter, require('./routes/search'));
app.use('/api/admin', apiLimiter, require('./routes/admin'));

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
