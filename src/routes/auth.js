const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const users = require('../models/userModel');
const { AppError } = require('../errors');
const { validate, registerSchema, loginSchema } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn, algorithm: 'HS256' });

// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (users.findByEmailWithHash(email)) throw new AppError(409, 'Ese correo ya está registrado');
    const passwordHash = await bcrypt.hash(password, 12); // contraseña NUNCA en texto plano
    const role = config.adminEmail && email === config.adminEmail ? 'admin' : 'user';
    const user = users.create({ name, email, passwordHash, role });
    res.status(201).json({ user, token: signToken(user) });
  } catch (e) { next(e); }
});

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const row = users.findByEmailWithHash(req.body.email);
    const ok = row && (await bcrypt.compare(req.body.password, row.password_hash));
    if (!ok) throw new AppError(401, 'Correo o contraseña incorrectos'); // mensaje genérico a propósito
    const user = users.findById(row.id);
    res.json({ user, token: signToken(user) });
  } catch (e) { next(e); }
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => res.json({ user: req.user }));

module.exports = router;
