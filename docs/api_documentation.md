# Internal API notes: health endpoint

This document is the team-facing API reference in place of a Swagger/OpenAPI
specification: no `api/docs/` spec exists in this repository, so the HTTP routes
are documented here. The authentication, registration and account-linking routes
were removed; what remains is the site's health route and the NestJS API's root
liveness route.
It explains *why* the route behaves as it does and *how* it is wired, with
placeholders for all values.

## Endpoint

| Route | Method | Behavior |
| --- | --- | --- |
| `/api/health` | GET | Dependency-free liveness probe returning `{ "ok": true }` for the compose healthcheck; exact nginx match keeps it on the site upstream |
| `GET /api/` (NestJS `server` service, npm package `server`, app listen port `3000`, nginx upstream `server:3000`) | GET | Liveness probe returning the plain-text `Hello World!`; nginx strips the `/api/` prefix before proxying to the API's `GET /` |

The handler lives in `apps/site/src/app/api/health/route.ts` and exports `GET`.
It requests no parameters, body, headers or authentication.

## Internal flow

1. `GET()` calls `Response.json({ ok: true })` directly: there is no middleware,
   service, repository or environment lookup on the path.
2. `docker-compose.yaml` probes the site container with
   `wget -qO- http://127.0.0.1:3000/api/health` every 10 seconds, so the route
   reports only that the Next.js process answers HTTP requests.
3. nginx matches `location = /api/health` before the broader `/api/` prefix and
   proxies it to the `veyra_site` upstream (`site:3000`). It needs no forwarded
   headers or session cookies, but receives the shared proxy headers anyway.
4. `tests/apps/site/api/health.test.ts` pins the contract: HTTP 200, a JSON
   `content-type` header and the `{ ok: true }` body. Those assertions are the
   reason the handler must stay dependency-free.

## Contract

| Status | Response | Condition |
| --- | --- | --- |
| `200` | `{ "ok": true }` | Always; the handler has no failure branch |

## Configuration

No environment variable is read by the handler. The compose `site` service only
passes `NODE_ENV` and `HOSTNAME`; the database and OAuth variables that the
removed endpoints needed are no longer passed to it. See
[Configuration](./configuration.md) for the variables still in use.

## Example

```bash
curl -ik "https://localhost/api/health"
# HTTP/1.1 200 OK
# content-type: application/json
# {"ok":true}

curl -i "http://localhost/api/health"
# HTTP/1.1 301 Moved Permanently
# location: https://localhost/api/health
```

`-k` is only needed because the development certificate is self-signed; a
CA-issued pair removes it.

## NestJS API liveness route

`AppController` in `apps/server/src/app.controller.ts` maps `GET /` to
`AppService.getHello()`, which returns the plain-text `Hello World!`. There is no
middleware, authentication or database access on the path. `main.ts` passes the
literal `3000` and the `HOST` value from `ConfigService` to `app.listen()`;
`validateEnvironment` no longer reads `PORT`. The service is not published on the
host, and the Compose healthcheck probes `http://127.0.0.1:3000/` with a 45-second
`start_period` (the Observe agent makes startup comparatively slow). nginx also
targets `server:3000`, so both external probes reach the application's listen port.

The public route is `https://<host>/api/`: nginx's `location /api/` proxies to the
`veyra_server` upstream with `proxy_pass http://veyra_server/;`. The trailing slash
strips `/api/`, so the API does not need a global prefix and a future `GET /bots`
would be reached as `https://<host>/api/bots`. `X-Forwarded-Proto: https` is set on
the upstream request; the API currently ignores it. Upgrade/streaming headers are
forwarded as well, so a future WebSocket or SSE route under `/api/` needs no proxy
change.

```bash
curl -ik "https://localhost/api/"
# HTTP/1.1 200 OK
# Hello World!

curl -ik "https://localhost/api/health"
# Proxied to the site, not the API: {"ok":true}
```

## Known limitations and open questions

- The probe reports HTTP liveness only. It never checked the database or any
  other dependency, including before the API removal, so a healthy response does
  not imply that the optional `db`/`migrate` services are reachable.
- No Swagger/OpenAPI file exists in this repository; this document is the
  canonical API reference.
- The development certificate is self-signed with `CN=localhost` and no SAN, so
  clients must trust it or pass `-k`; production needs a CA-issued pair mounted at
  `ssl/`. No public domain is configured (`server_name _`), so the public host is
  whatever address the nginx container is reached at.

## Internal Changelog

- 2026-12-02 — Updated `apps/server/Dockerfile` to use `--filter server` for the
  install, build and deploy steps, so the image can be built after the package
  rename from `api` to `server`. No HTTP route contract changed.
- 2026-12-02 — Aligned the nginx upstream (`server:3000`) and the Compose
  healthcheck (`127.0.0.1:3000`) with the server's fixed listen port, so the
  private `/api/` route and the container probe reach the NestJS app. No HTTP
  route contract changed.
- 2026-12-01 — Documentation/comment pass: the npm package is now `server`, so
  `--filter api` commands and the server Dockerfile's filters no longer resolve.
  `validateEnvironment` dropped `PORT` and `main.ts` hardcodes `3000` while nginx
  and the Compose healthcheck still target `3001`; recorded as a known limitation.
  No HTTP route contract changed.
- 2026-11-29 — Standardized the deployment name on `server`: the Compose service
  and container are `server`/`veyra-server` and the nginx upstream is
  `veyra_server` (`server:3001`). The npm package stays `api` and the public
  `/api/` route contract is unchanged.
- 2026-11-29 — Corrected the NestJS source path to `apps/server` after the directory
  rename; the package name `api` is unchanged. No HTTP endpoint changed.
- 2026-11-28 — Verified both routes against the code and corrected stale claims
  about the removed site authentication flow in the data-layer docs; added the
  documentation/comment pass entry to the root changelog. No route contract changed.
- 2026-11-28 — Enabled HTTPS on nginx port 443 with an HTTP-to-HTTPS redirect on
  port 80, added the `/api/` location pointing at the `api` upstream (prefix
  stripping), kept `/api/health` on the site, pinned the API container port to
  `3001` and removed its direct host publication. No route contract changed:
  `GET /` is now reachable publicly as `GET /api/`.
- 2026-11-28 — Containerized the NestJS `apps/api` service: added validated
  `@nestjs/config` loading, explicit `PORT`/`HOST` binding, a multi-stage image and
  a compose service with a liveness probe. No route contract changed; `GET /` is
  now documented as the API container's probe target.
- 2026-11-27 — Added `/api/health` to the endpoint table and examples, and made
  this document the canonical API reference now that the repository has no
  Swagger/OpenAPI spec.
- 2026-11-28 — Documented the `database` repository layer: typed Prisma helpers
  for bots, authorization requests, accounts, sessions and verification tokens.
  No HTTP endpoint changed.
- 2026-11-28 — Removed all authentication, registration and linked-provider API
  routes together with their UI clients, NextAuth/adapter dependencies and OAuth
  configuration. The reason was the request to keep only the health API. The
  health route, its 200/`{ "ok": true }` contract and its test were left intact;
  this document was rewritten to cover it alone.
