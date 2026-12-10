const jwt = require('jsonwebtoken');
const config = require('../config');
const { AppError } = require('../errors');
const users = require('../models/userModel');

// Autenticación: valida el JWT del header "Authorization: Bearer <token>".
function authenticate(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return next(new AppError(401, 'Falta el token de autenticación'));
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    const user = users.findById(payload.sub);
    if (!user) return next(new AppError(401, 'Usuario no encontrado'));
    req.user = user;
    next();
  } catch {
    next(new AppError(401, 'Token inválido o expirado'));
  }
}

// Autorización por rol.
const requireRole = (role) => (req, _res, next) =>
  req.user && req.user.role === role ? next() : next(new AppError(403, 'No tienes permisos para esta acción'));

module.exports = { authenticate, requireRole };
