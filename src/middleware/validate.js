const { z } = require('zod');
const { AppError } = require('../errors');

// Mensajes de validación genéricos en español.
z.config(z.locales.es());

// Valida y "limpia" (strip de campos desconocidos) body o query con un esquema Zod.
const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ campo: i.path.join('.'), mensaje: i.message }));
    return next(new AppError(400, 'Datos inválidos', details));
  }
  req[source] = result.data;
  next();
};

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Mínimo 2 caracteres').max(60),
  email: z.string().trim().toLowerCase().email('Correo inválido').max(120),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .max(72, 'Máximo 72 caracteres')
    .regex(/[A-Za-z]/, 'Debe incluir una letra')
    .regex(/[0-9]/, 'Debe incluir un número'),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(72),
});

const status = z.enum(['por_leer', 'leyendo', 'leido']);

const bookCreateSchema = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(200),
  author: z.string().trim().max(200).optional(),
  year: z.number().int().min(0).max(2100).nullable().optional(),
  coverUrl: z.string().url().max(300).startsWith('https://').nullable().optional(),
  olid: z.string().max(60).nullable().optional(),
  status: status.optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  notes: z.string().max(2000).optional(),
});

const bookUpdateSchema = bookCreateSchema.omit({ coverUrl: true, olid: true }).partial();

const bookListQuery = z.object({
  status: status.optional(),
  q: z.string().trim().max(100).optional(),
});

const searchQuery = z.object({ q: z.string().trim().min(2, 'Escribe al menos 2 caracteres').max(100) });

module.exports = { validate, registerSchema, loginSchema, bookCreateSchema, bookUpdateSchema, bookListQuery, searchQuery };
