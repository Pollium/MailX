#!/usr/bin/env bash
# Corre la red de tests del backend dentro de un contenedor con el venv de la
# imagen (que tiene las 90 deps) + pytest. Monta server/ en /work como solo
# lectura. Uso: tools/run-server-tests.sh  (desde la raíz del repo)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RUNNER="${TEST_RUNNER_IMAGE:-mailu-admin:test-runner}"

# Construye la imagen de test una vez (imagen actual + pytest) si no existe.
if ! docker image inspect "$RUNNER" >/dev/null 2>&1; then
  echo "→ construyendo $RUNNER (imagen fork + pytest)…"
  docker build -t "$RUNNER" - <<DOCKER
FROM mailu-spa/admin:fork
RUN /app/venv/bin/pip install --no-cache-dir pytest
DOCKER
fi

docker run --rm -v "$ROOT/server:/work:ro" "$RUNNER" sh -c '
  cd /work
  SECRET_KEY=test DOMAIN=example.com HOSTNAMES=mail.example.com HOSTNAME=mail.example.com \
  DB_FLAVOR=sqlite SQLITE_DATABASE_FILE=:memory: MEMORY_SESSIONS=true \
  RATELIMIT_STORAGE_URL=memory:// SESSION_COOKIE_SECURE=false CREDENTIAL_ROUNDS=4 \
  PYTHONPATH=/work /app/venv/bin/python -m pytest tests/ -p no:cacheprovider -p no:warnings "$@"
' -- "$@"
