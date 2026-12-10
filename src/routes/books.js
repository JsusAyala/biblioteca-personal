const router = require('express').Router();
const books = require('../models/bookModel');
const { AppError } = require('../errors');
const { authenticate } = require('../middleware/auth');
const { validate, bookCreateSchema, bookUpdateSchema, bookListQuery } = require('../middleware/validate');

router.use(authenticate); // todas las rutas de libros requieren sesión

const parseId = (req, _res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return next(new AppError(400, 'ID inválido'));
  req.params.id = id;
  next();
};

router.get('/', validate(bookListQuery, 'query'), (req, res) => {
  res.json({ books: books.list(req.user.id, req.query) });
});

router.post('/', validate(bookCreateSchema), (req, res) => {
  res.status(201).json({ book: books.create(req.user.id, req.body) });
});

router.get('/:id', parseId, (req, res, next) => {
  const book = books.get(req.user.id, req.params.id);
  book ? res.json({ book }) : next(new AppError(404, 'Libro no encontrado'));
});

router.put('/:id', parseId, validate(bookUpdateSchema), (req, res, next) => {
  const book = books.update(req.user.id, req.params.id, req.body);
  book ? res.json({ book }) : next(new AppError(404, 'Libro no encontrado'));
});

router.delete('/:id', parseId, (req, res, next) => {
  books.remove(req.user.id, req.params.id) ? res.status(204).end() : next(new AppError(404, 'Libro no encontrado'));
});

module.exports = router;
