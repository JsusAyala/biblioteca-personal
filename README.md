# Biblioteca Personal

Aplicación web integral (frontend + backend + base de datos) para administrar tu lista de lectura.
Cada usuario se registra, busca libros en **Open Library** (API externa) y los organiza en
*Por leer / Leyendo / Leídos*, con calificación de 1 a 5 estrellas.

> Proyecto del curso **Desarrollo Web Integral** · ING 9° TI · Sept–Dic 2026

![Arquitectura](docs/arquitectura.svg)

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | HTML + CSS + JavaScript (SPA sin frameworks, servida por Express) |
| Backend | Node.js 22+ · Express 4 · API REST propia |
| Base de datos | SQLite (`better-sqlite3`) |
| Seguridad | JWT, bcrypt, Zod, Helmet, CORS, rate limiting |
| Servicio externo | Open Library Search API (sin API key) |
| Pruebas | Jest + Supertest |
| DevOps | Docker, Docker Compose, Caddy (HTTPS), GitHub Actions |

## Ejecutar en local

```bash
git clone https://github.com/<tu-usuario>/biblioteca-personal.git
cd biblioteca-personal
npm install
cp .env.example .env        # en Windows: copy .env.example .env
# Edita .env y pon un JWT_SECRET largo y aleatorio:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm start
```

Abre <http://localhost:3000>. Para usar el rol **admin**, registra una cuenta con el correo definido en `ADMIN_EMAIL`.

### Con Docker

```bash
cp .env.example .env   # y edita JWT_SECRET
docker compose up --build
```

### Pruebas

```bash
npm test               # ejecuta Jest con reporte de cobertura
```

## Variables de entorno

| Variable | Descripción | Por defecto |
|---|---|---|
| `JWT_SECRET` | **Obligatoria.** Secreto para firmar tokens (≥16 caracteres) | — |
| `JWT_EXPIRES_IN` | Duración del token | `1h` |
| `PORT` | Puerto HTTP | `3000` |
| `DB_PATH` | Ruta del archivo SQLite | `./data/biblioteca.db` |
| `ADMIN_EMAIL` | Correo que recibe rol admin al registrarse | vacío |
| `OPENLIBRARY_URL` | URL base del servicio externo | `https://openlibrary.org` |
| `CORS_ORIGIN` | Origen permitido para CORS | `http://localhost:3000` |

## API REST

Todas las rutas (salvo `register`, `login` y `health`) requieren `Authorization: Bearer <token>`.

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Crea cuenta y devuelve token |
| POST | `/api/auth/login` | Inicia sesión |
| GET | `/api/auth/me` | Usuario actual |
| GET | `/api/books?status=&q=` | Lista tus libros (filtros opcionales) |
| POST | `/api/books` | Agrega un libro |
| GET | `/api/books/:id` | Detalle |
| PUT | `/api/books/:id` | Actualiza estado, calificación, notas, etc. |
| DELETE | `/api/books/:id` | Elimina |
| GET | `/api/search?q=` | Busca en Open Library (servicio externo) |
| GET | `/api/admin/users` | Lista usuarios (solo admin) |
| GET | `/api/health` | Estado del servicio |

## Documentación

- [Arquitectura y justificación](docs/ARQUITECTURA.md)
- [Manual de instalación y despliegue](docs/INSTALACION.md)
- [Seguridad (incluye HTTPS en producción)](docs/SEGURIDAD.md)
- [Evidencias de pruebas y despliegue](docs/EVIDENCIAS.md)

## Estructura

```
src/          backend (app, config, db, routes, models, services, middleware)
public/       frontend (index.html, app.js, styles.css)
tests/        pruebas automatizadas (Jest + Supertest)
docs/         documentación y evidencias
.github/      pipeline CI/CD
```

## Integrantes

- _Nombre 1 – matrícula_
- _Nombre 2 – matrícula_
