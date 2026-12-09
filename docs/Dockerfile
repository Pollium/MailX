# mailx.pollium.io, construido por Quantum en cada push desde compose.quantum.yml.
# Una sola etapa: next start vuelve a compilar source.config.ts al cargar next.config.mjs.

FROM node:24-bookworm-slim
WORKDIR /app

COPY . .
RUN npm ci --no-audit --no-fund
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000
CMD ["npm", "start"]
