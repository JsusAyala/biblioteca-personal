FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
# better-sqlite3 incluye binarios precompilados; se omite la compilación con node-gyp
RUN npm ci --omit=dev --ignore-scripts
COPY src ./src
COPY public ./public
RUN mkdir -p /app/data && chown -R node:node /app
USER node
EXPOSE 3000
HEALTHCHECK CMD node -e "fetch('http://localhost:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
