# mailx.pollium.io, built by Quantum on each push from compose.quantum.yml.
# One stage: next start compiles source.config.ts again when it loads next.config.mjs.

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
