const config = require('../config');

function notFound(req, res) {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON malformado' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Cuerpo demasiado grande' });
  const status = err.status || 500;
  if (status >= 500 && config.env !== 'test') console.error(err);
  res.status(status).json({
    error: status >= 500 && !err.status ? 'Error interno del servidor' : err.message, // no se filtran detalles internos
    ...(err.details ? { detalles: err.details } : {}),
  });
}

module.exports = { notFound, errorHandler };
