# MailX

A React admin panel and webmail for [Mailu](https://mailu.io) 2024.06. It replaces Mailu's
`admin` image on the same database, so you can switch back any time.

**[Read the docs →](https://mailx.pollium.io)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/public/shots/mail-dark.webp">
  <img alt="Inbox with a thread open in the side panel" src="docs/public/shots/mail-light.webp">
</picture>

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/shots/admin-dark.webp">
    <img alt="Users grouped by domain" src="docs/public/shots/admin-light.webp" width="49%">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/shots/settings-dark.webp">
    <img alt="Auto-reply settings" src="docs/public/shots/settings-light.webp" width="49%">
  </picture>
</p>

## Deploy

Follow the [deploy guide](https://mailx.pollium.io/docs/deploy). In short: build this image,
point Mailu's `admin` service at it and set `API=true`.

## Repository

- `client/`: the app (React 19, [Readable](https://github.com/Pollium/Readable), HeroUI, Tailwind 4, Vite 7).
- `server/`: Mailu's Flask backend and the app's API (`server/mailu/spa`).
- `docs/`: the docs site (Fumadocs), deployed from `compose.quantum.yml`.

## Checks

```sh
cd client && npm ci && npm run typecheck && npm run lint && npm test
tools/run-server-tests.sh
```

## License

[MIT](LICENSE.md), like Mailu.
