# Arquitectura

![Diagrama de arquitectura](arquitectura.svg)

## Diagrama (versión Mermaid, se renderiza en GitHub)

```mermaid
flowchart LR
  U[Navegador<br/>SPA HTML/CSS/JS] -- HTTPS --> P[Proxy inverso<br/>Caddy / Nginx]
  P -- HTTP --> M
  subgraph S[Servidor Node.js + Express - Docker]
    M[Middleware<br/>helmet · CORS · rate limit · JWT · Zod] --> R[Rutas REST<br/>auth · books · search · admin]
    R --> MO[Modelos<br/>Repository]
    R --> SV[Servicios<br/>openLibrary.js]
  end
  MO --> DB[(SQLite<br/>users · books)]
  SV -- HTTPS --> EXT[(Open Library API)]
```

## Modelo de datos

```mermaid
erDiagram
  USERS ||--o{ BOOKS : posee
  USERS { int id PK
          text name
          text email UK
          text password_hash
          text role }
  BOOKS { int id PK
          int user_id FK
          text title
          text author
          int year
          text status
          int rating
          text notes }
```

## Justificación

**Arquitectura en capas con servidor monolítico (cliente–servidor).**
El proyecto tiene un solo equipo, un dominio pequeño y un solo despliegue; un monolito modular evita la
complejidad de microservicios sin perder separación de responsabilidades. Las capas son:
`Middleware → Rutas (controladores) → Modelos/Servicios → Base de datos / API externa`.

**Framework: Express.** Minimalista, el estándar de facto en Node.js, con un ecosistema maduro para
seguridad (helmet, rate-limit) y pruebas (Supertest). Permite entender cada pieza del flujo HTTP.

**Base de datos: SQLite.** Relacional, sin servidor que instalar (ideal para que cualquiera ejecute el
proyecto), con integridad referencial y restricciones `CHECK`. Como todo el SQL está aislado en `models/`,
migrar a PostgreSQL o MySQL solo requiere cambiar esa capa.

**Frontend: SPA con JavaScript puro.** Evita un paso de compilación y reduce la superficie de ataque;
Express la sirve como archivos estáticos, así que frontend y backend comparten origen (sin problemas de CORS).

### Patrones utilizados

| Patrón | Dónde | Para qué |
|---|---|---|
| Arquitectura en capas / MVC adaptado a API | `routes/`, `models/`, `services/` | Separar HTTP, datos y lógica externa |
| Repository | `models/*.js` | Aislar el SQL; facilitar cambiar de BD |
| Middleware / Chain of Responsibility | `middleware/` | Autenticación, validación y errores reutilizables |
| Service / Adapter | `services/openLibrary.js` | Traduce la respuesta externa al formato interno |
| Proxy (backend como intermediario) | `/api/search` | El navegador no llama directo al servicio externo; se controla timeout y errores |
| Token-based authentication (JWT) | `routes/auth.js`, `middleware/auth.js` | API *stateless*, escalable |
| Configuración por entorno (12-factor) | `config.js` | Secretos fuera del código |

## Integración externa

`GET /api/search?q=` → el servicio `openLibrary.js` consulta `https://openlibrary.org/search.json` con
timeout de 6 s, convierte los resultados a `{olid, title, author, year, coverUrl}` y responde **502** si el
servicio falla, sin romper la aplicación.
