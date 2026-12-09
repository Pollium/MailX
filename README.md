# Mailu Admin (fork con SPA)

Fork del componente **admin** de [Mailu](https://mailu.io) 2024.06. Sustituye la interfaz
web clásica por un SPA en React (panel de administración, ajustes y webmail) servido en
`/admin`, con su API JSON en `/api`.

- `client/`: SPA (React 19, [Readable](https://github.com/Pollium/Readable), HeroUI, Tailwind 4, Vite 7). Se compila dentro de la imagen.
- `server/`: backend Flask de Mailu más la API del SPA (`server/mailu/spa`).
- `Dockerfile`: genera una imagen que **reemplaza** a `ghcr.io/mailu/admin`.

> Esta imagen no funciona sola. Es una pieza de un stack Mailu (`front`, `imap`, `smtp`,
> `redis`, `resolver`…). El webmail entra al buzón a través del `front`, por los puertos
> internos de webmail (10143 IMAP y 10025 SMTP).

## Requisitos

- Un Mailu **2024.06** desplegado con Docker Compose. Si aún no lo tienes, mira el paso 1.
- Docker 23 o superior, con BuildKit (el `Dockerfile` usa `# syntax=`).
- Un resolver DNS que valide DNSSEC. El contenedor `resolver` de Mailu ya lo hace; sin él,
  el admin no arranca.

## Despliegue paso a paso

### 1. Tener Mailu funcionando

Si partes de cero, genera la configuración en <https://setup.mailu.io>:

- Versión **2024.06**.
- Activa la interfaz de administración (*Admin*).

Obtendrás un `docker-compose.yml` y un `mailu.env` en `/mailu`. Arráncalo una vez con las
imágenes oficiales (`docker compose up -d`) y comprueba que funciona antes de seguir.

### 2. Hacer copia de seguridad

```sh
cd /mailu
docker compose stop admin
cp -a /mailu/data /mailu/data.bak-$(date +%F)
```

El fork usa las mismas migraciones de base de datos que Mailu 2024.06. Aun así, guarda la
copia antes de cambiar de imagen.

### 3. Construir la imagen

En la máquina donde está este repositorio:

```sh
git clone <url-de-este-repo> mailu-admin
cd mailu-admin
docker build -t mailu-spa/admin:fork .
```

- Si construyes en una arquitectura distinta a la del servidor (por ejemplo, en un Mac ARM
  para un servidor x86):

  ```sh
  docker buildx build --platform linux/amd64 -t mailu-spa/admin:fork --load .
  ```

- Si el servidor es otra máquina, copia la imagen:

  ```sh
  docker save mailu-spa/admin:fork | ssh usuario@servidor docker load
  ```

  También puedes subirla a tu registro con `docker tag` y `docker push`.

### 4. Ajustar `mailu.env`

Edita `/mailu/mailu.env` y asegúrate de tener:

```env
# Panel en /admin (el SPA está compilado con esa base: no cambies la ruta).
ADMIN=true
WEB_ADMIN=/admin

# Obligatorio: el front de Mailu solo envía /api al admin si API está activo.
API=true
WEB_API=/api
```

- `API_TOKEN` no se usa en este fork. Puedes dejarlo como esté.
- Opcional: `WEBROOT_REDIRECT=/admin` hace que `https://tu-dominio/` abra el SPA.

### 5. Usar la imagen en `docker-compose.yml`

En `/mailu/docker-compose.yml`, cambia solo la línea `image` del servicio `admin` y deja
el resto igual (volúmenes, `env_file`, `dns`, `depends_on`…):

```yaml
  admin:
    image: mailu-spa/admin:fork
    pull_policy: never   # es una imagen local: evita que `docker compose pull` falle
```

Si la subiste a un registro, pon su nombre completo y quita `pull_policy`.

### 6. Arrancar

```sh
cd /mailu
docker compose up -d --force-recreate admin front
```

Hay que recrear `front` para que lea `API=true`. Al arrancar, el admin ejecuta
`flask db upgrade`; con una base de datos de Mailu 2024.06 no cambia nada.

### 7. Crear el primer administrador (solo en instalaciones nuevas)

```sh
docker compose exec admin flask mailu admin admin tu-dominio.com 'contraseña-segura'
```

Otra opción es definir `INITIAL_ADMIN_ACCOUNT`, `INITIAL_ADMIN_DOMAIN` e
`INITIAL_ADMIN_PW` en `mailu.env`.

### 8. Comprobar

```sh
docker compose ps admin                         # debe estar "healthy"
docker compose logs --tail=50 admin             # sin líneas CRITICAL
curl -sk https://mail.tu-dominio.com/api/health # {"data":{"status":"ok"}}
```

En el navegador:

1. Abre `https://mail.tu-dominio.com/admin` e inicia sesión.
2. Un administrador entra al panel. Un usuario normal entra directamente al correo
   (`/admin/mail`).
3. Abre un correo y pulsa un enlace: se abre en una pestaña nueva.
4. Cierra sesión y entra con otra cuenta: debes ver el buzón de la cuenta nueva.

## Actualizar

```sh
cd mailu-admin
git pull
docker build -t mailu-spa/admin:fork .
# (si el servidor es otra máquina, copia la imagen como en el paso 3)

cd /mailu
docker compose up -d --force-recreate admin
```

No hace falta vaciar la caché del navegador: `index.html` se sirve con `no-cache` y los
assets llevan hash en el nombre.

## Volver a la imagen oficial

1. En `docker-compose.yml`, devuelve el servicio `admin` a su imagen original:
   `image: ${DOCKER_ORG:-ghcr.io/mailu}/${DOCKER_PREFIX:-}admin:${MAILU_VERSION:-2024.06}`.
   Quita también `pull_policy: never`.
2. Ejecuta `docker compose up -d --force-recreate admin`.

La base de datos es compatible en ambos sentidos. Las etiquetas de correo del webmail
viven en Redis y la imagen oficial simplemente las ignora.

## Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| El admin no arranca y el log dice `DNS resolver … isn't doing DNSSEC validation` | El contenedor no usa un resolver con DNSSEC. Usa el `resolver` de Mailu (sección `dns:` del servicio). [FAQ de Mailu](https://mailu.io/master/faq.html#the-admin-container-won-t-start-and-its-log-says-critical-your-dns-resolver-isn-t-doing-dnssec-validation). |
| `/admin` carga, pero el login y todas las acciones fallan con 404 | Falta `API=true`, o `front` no se recreó después de cambiarlo (paso 6). |
| Tras iniciar sesión vuelve a la pantalla de login | Entras por `http://` con `TLS_FLAVOR` distinto de `notls`: la cookie de sesión es `Secure` y el navegador no la envía. Entra por `https://`. |
| El panel funciona pero el correo muestra errores al cargar | El admin no llega al `front` por los puertos 10143/10025. Comprueba que ambos están en la misma red de Compose y que `FRONT_ADDRESS` (por defecto `front`) resuelve. |
| `docker build` falla en la primera línea (`# syntax=`) | BuildKit no está activo. Usa Docker 23+ o `DOCKER_BUILDKIT=1 docker build …`. |
| `docker compose pull` falla con `mailu-spa/admin:fork` | Es una imagen local: añade `pull_policy: never` al servicio (paso 5). |

## Antes de desplegar: comprobaciones

```sh
# Cliente
cd client
npm ci
npm run typecheck
npm run lint
npm test
npm run build

# Servidor (necesita la imagen del paso 3, ejecuta pytest dentro de ella)
cd ..
tools/run-server-tests.sh
```
