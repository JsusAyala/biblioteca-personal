# Seguridad

| Requisito | Implementación | Archivo |
|---|---|---|
| Autenticación | Login con correo/contraseña → JWT firmado (HS256) con expiración | `routes/auth.js`, `middleware/auth.js` |
| Autorización | Rol `user`/`admin` (`requireRole`) y aislamiento por propietario (`WHERE user_id = ?`) | `middleware/auth.js`, `models/bookModel.js` |
| Contraseñas protegidas | `bcryptjs` con 12 rondas; el hash nunca se devuelve en respuestas | `routes/auth.js`, `models/userModel.js` |
| Validación de datos | Esquemas Zod para body y query; campos desconocidos descartados; límite de 10 KB por petición | `middleware/validate.js` |
| Inyección SQL | Solo consultas parametrizadas | `models/` |
| XSS | El frontend usa `textContent` (nunca `innerHTML`) + Content-Security-Policy de Helmet | `public/app.js`, `app.js` |
| Fuerza bruta | `express-rate-limit`: 20 intentos / 15 min en `/api/auth` | `src/app.js` |
| Variables sensibles | `.env` fuera de Git (`.gitignore`); la app no arranca sin `JWT_SECRET`; en CI/CD se usan *GitHub Secrets* | `config.js`, `.gitignore` |
| Cabeceras HTTP | Helmet (CSP, HSTS en producción, nosniff…); se oculta `X-Powered-By` | `src/app.js` |
| Errores | Respuestas genéricas en 500; el login no revela si el correo existe | `middleware/errorHandler.js` |
| Dependencias | `npm audit` en el pipeline | `.github/workflows/ci.yml` |
| Contenedor | Se ejecuta como usuario no root (`USER node`) | `Dockerfile` |

## HTTPS

- **Desarrollo:** HTTP en `localhost` (aceptado para pruebas locales).
- **Producción:** el tráfico llega por HTTPS a un proxy inverso (Caddy, ver `Caddyfile` y
  `docker-compose.prod.yml`) que gestiona certificados Let's Encrypt de forma automática y reenvía a Express.
  Con `NODE_ENV=production` la app (a) confía en el proxy (`trust proxy`), (b) redirige HTTP→HTTPS,
  y (c) envía la cabecera `Strict-Transport-Security` (HSTS).
- En plataformas PaaS (Render, Railway…) el HTTPS lo provee la propia plataforma.

## Mejoras futuras
Tokens de refresco con cookies `HttpOnly`, verificación de correo, bloqueo temporal de cuentas, migrar a PostgreSQL.
