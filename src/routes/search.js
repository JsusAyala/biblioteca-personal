const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { validate, searchQuery } = require('../middleware/validate');
const { searchBooks } = require('../services/openLibrary');

// GET /api/search?q=...  -> consulta el servicio externo Open Library
router.get('/', authenticate, validate(searchQuery, 'query'), async (req, res, next) => {
  try {
    res.json({ results: await searchBooks(req.query.q) });
  } catch (e) { next(e); }
});

module.exports = router;
