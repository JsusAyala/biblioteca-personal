# Manual de instalación

## Requisitos
- Node.js 18 o superior (recomendado 20) y npm
- Git
- (Opcional) Docker y Docker Compose

## 1. Instalación local
```bash
git clone https://github.com/<tu-usuario>/biblioteca-personal.git
cd biblioteca-personal
npm install
```
`better-sqlite3` incluye binarios precompilados; si tu sistema necesita compilar, instala las
herramientas de compilación (Windows: *Build Tools for Visual Studio*; Linux: `build-essential python3`).

## 2. Configuración
```bash
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # copia el resultado
```
Pega el valor en `JWT_SECRET` dentro de `.env`. Sin este valor la aplicación **no arranca** (es intencional).

## 3. Ejecutar
```bash
npm start          # producción simple
npm run dev        # recarga automática al editar
```
Abre http://localhost:3000. La base de datos se crea sola en `./data/biblioteca.db`.

## 4. Pruebas
```bash
npm test
```

## 5. Docker
```bash
docker compose up --build            # local en http://localhost:3000
```

## 6. Despliegue en un servidor (VPS) con HTTPS
1. Apunta un dominio (registro A) a la IP del servidor.
2. En el servidor: instala Docker, clona el repositorio y crea `.env` con un `JWT_SECRET` nuevo.
3. Ejecuta:
   ```bash
   DOMAIN=biblioteca.tudominio.com docker compose -f docker-compose.prod.yml up -d --build
   ```
4. Caddy obtiene el certificado de Let's Encrypt automáticamente y redirige HTTP → HTTPS.
5. Verifica: `curl https://biblioteca.tudominio.com/api/health`.

Alternativa PaaS (Render, Railway, Fly.io): conecta el repositorio, define las variables de entorno
(`NODE_ENV=production`, `JWT_SECRET`, `DB_PATH` sobre un volumen persistente) y la plataforma provee HTTPS.

## 7. CI/CD
Cada `push` y *pull request* ejecuta `.github/workflows/ci.yml`: instalación, pruebas, auditoría de
dependencias y, en `main`, construcción y publicación de la imagen Docker en GitHub Container Registry
(`ghcr.io/<usuario>/biblioteca-personal`).

## Problemas frecuentes
| Síntoma | Solución |
|---|---|
| `JWT_SECRET no está definido` | Crea `.env` y define el secreto |
| `EADDRINUSE` | Cambia `PORT` en `.env` |
| La búsqueda devuelve 502 | Sin internet o Open Library caído; reintenta |
