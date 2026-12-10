const router = require('express').Router();
const users = require('../models/userModel');
const { authenticate, requireRole } = require('../middleware/auth');

// Solo rol "admin" (ejemplo de autorización)
router.get('/users', authenticate, requireRole('admin'), (_req, res) => res.json({ users: users.list() }));

module.exports = router;
