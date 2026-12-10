# Evidencias

## 1. Pruebas automatizadas (generadas)
- Salida completa de Jest con cobertura: [`evidencias/pruebas-salida.txt`](evidencias/pruebas-salida.txt) — **21 pruebas, 2 suites, todas aprobadas**.
- Ejecución real de la API con `curl`: [`evidencias/api-curl.txt`](evidencias/api-curl.txt).

## 2. Capturas que debes tomar tú (guárdalas en `docs/evidencias/`)

| # | Captura | Archivo sugerido | Cómo obtenerla |
|---|---|---|---|
| 1 | Pantalla de registro/login | `01-login.png` | `npm start` → http://localhost:3000 |
| 2 | Estantería con libros y filtros | `02-estanteria.png` | Agrega varios libros |
| 3 | Búsqueda en Open Library con resultados | `03-busqueda-externa.png` | Busca "García Márquez" |
| 4 | Base de datos con datos | `04-base-de-datos.png` | `sqlite3 data/biblioteca.db "select id,email,role,substr(password_hash,1,20) from users;"` (muestra el hash, no la contraseña) |
| 5 | Respuesta de la API REST (Postman/curl) | `05-api.png` | Ver comandos en `api-curl.txt` |
| 6 | Error 401 sin token / 400 por validación | `06-errores.png` | Misma colección |
| 7 | `npm test` en tu terminal | `07-tests.png` | `npm test` |
| 8 | Repositorio en GitHub con commits | `08-github.png` | Navegador |
| 9 | Pipeline de GitHub Actions en verde | `09-ci.png` | Pestaña *Actions* |
| 10 | Imagen en GHCR / app desplegada con HTTPS (candado) | `10-despliegue.png` | Pestaña *Packages* / URL pública |
| 11 | `.env` ignorado por Git | `11-gitignore.png` | `git status` sin `.env` |

## 3. Resumen de cobertura
Ver tabla al final de `pruebas-salida.txt` (≈95 % de sentencias, 98 % de líneas).
