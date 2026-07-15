# syntax=docker/dockerfile-upstream:1.4.3

ARG DISTRO=ghcr.io/mailu/alpine:3.20.7

FROM node:21-alpine3.18 AS spa

WORKDIR /work

COPY client/package.json client/package-lock.json ./
RUN set -euxo pipefail \
  ; npm config set update-notifier false \
  ; npm ci --no-audit --no-fund

COPY client/ ./
RUN set -euxo pipefail \
  ; npm run build

ARG DISTRO=ghcr.io/mailu/alpine:3.20.7
FROM $DISTRO AS venv

ENV TZ=Etc/UTC LANG=C.UTF-8 VIRTUAL_ENV=/app/venv
WORKDIR /app

COPY server/requirements-build.txt ./
RUN set -euxo pipefail \
  ; apk add --no-cache py3-pip \
  ; python3 -m venv ${VIRTUAL_ENV} \
  ; ${VIRTUAL_ENV}/bin/pip install --no-cache-dir -r requirements-build.txt \
  ; apk del -r py3-pip \
  ; rm -f /tmp/*.pem

COPY server/requirements.txt ./
COPY server/libs/ libs/

ENV \
  PATH="${VIRTUAL_ENV}/bin:${PATH}" \
  CXXFLAGS="-g -O2 -fdebug-prefix-map=/app=. -fstack-protector-strong -Wformat -Werror=format-security -fstack-clash-protection -fexceptions" \
  CFLAGS="-g -O2 -fdebug-prefix-map=/app=. -fstack-protector-strong -Wformat -Werror=format-security -fstack-clash-protection -fexceptions" \
  CPPFLAGS="-Wdate-time -D_FORTIFY_SOURCE=2" \
  LDFLAGS="-Wl,-z,noexecstack -Wl,-z,relro -Wl,-z,now"

RUN set -euxo pipefail \
  ; machine="$(uname -m)" \
  ; deps="build-base gcc libffi-dev python3-dev mariadb-dev" \
  ; [[ "${machine}" != x86_64 ]] && \
      deps="${deps} cargo git libretls-dev mariadb-connector-c-dev postgresql-dev" \
  ; apk add --virtual .build-deps ${deps} \
  ; [[ "${machine}" == armv7* ]] && \
      mkdir -p /root/.cargo/registry/index && \
      git clone --bare https://github.com/rust-lang/crates.io-index.git /root/.cargo/registry/index/github.com-1285ae84e5963aae \
  ; pip install -r requirements.txt \
  ; rm -rf /root/.cargo /tmp/*.pem /root/.cache

ARG DISTRO=ghcr.io/mailu/alpine:3.20.7
FROM $DISTRO

ARG VERSION=local
LABEL version=$VERSION

ENV TZ=Etc/UTC LANG=C.UTF-8

ARG MAILU_UID=1000
ARG MAILU_GID=1000

RUN set -euxo pipefail \
  ; addgroup -Sg ${MAILU_GID} mailu \
  ; adduser -Sg ${MAILU_UID} -G mailu -h /app -g "mailu app" -s /bin/bash mailu \
  ; apk add --no-cache bash ca-certificates curl python3 tzdata libressl mariadb-connector-c postgresql-libs \
  ; ! [[ "$(uname -m)" == x86_64 ]] \
    || apk add --no-cache --repository=http://dl-cdn.alpinelinux.org/alpine/edge/testing hardened-malloc

WORKDIR /app

COPY --from=venv /app/venv/ /app/venv/

ENV \
  VIRTUAL_ENV=/app/venv \
  PATH="/app/venv/bin:${PATH}" \
  ADMIN_ADDRESS="admin" \
  FRONT_ADDRESS="front" \
  FTS_ATTACHMENTS_ADDRESS="tika" \
  SMTP_ADDRESS="smtp" \
  IMAP_ADDRESS="imap" \
  OLETOOLS_ADDRESS="oletools" \
  REDIS_ADDRESS="redis" \
  ANTIVIRUS_ADDRESS="antivirus" \
  ANTISPAM_ADDRESS="antispam" \
  WEBMAIL_ADDRESS="webmail" \
  WEBDAV_ADDRESS="webdav" \
  FLASK_APP=mailu

COPY server/start.py /

COPY server/migrations/ ./migrations/
COPY server/mailu/ ./mailu/

COPY --from=spa /work/dist/ ./mailu/static/spa/

RUN echo $VERSION >/version

HEALTHCHECK CMD curl -m3 -skfLo /dev/null http://localhost:8080/ping

VOLUME ["/data", "/dkim"]

CMD /start.py
