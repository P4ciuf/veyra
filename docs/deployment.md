# Deployment and operations

This document describes the container images and the Docker Compose stack defined in
the repository, including the configuration they require and the remaining limitations.
The development-side view of the same setup is in
[Development workflow](./development.md#docker).

## Images

### Discord bot

`apps/discordBot/Dockerfile` is a two-stage image:

1. `build` (`node:24-alpine`) installs pnpm 12.23.0 globally, copies the root
   manifests plus the `apps/discordBot` manifest/tsconfig and the full
   `packages/shared` and `packages/database` workspaces, and runs
   `pnpm install --frozen-lockfile --filter discord-bot... --ignore-scripts`.
   It then copies `apps/discordBot/src`, runs `pnpm -r run build` over the copied
   workspace packages (`shared`, `database` and `discord-bot`), and deploys
   production dependencies with `pnpm --filter discord-bot --prod deploy /out`.
   Lifecycle scripts are skipped at install time because they need the sources
   copied in the next layer. The database sources and schema are required because
   `pnpm deploy` packs injected workspace copies with their own `prepack` build;
   the deployed tree therefore also includes the generated Prisma client.
2. `runtime` (`node:24-alpine`) sets `NODE_ENV=production`, copies `/out` into
   `/app`, and starts `node dist/main.js`. No `.env` file is baked into the image.

Build context is the repository root. The package scripts expose:

| Command | Effect |
| --- | --- |
| `pnpm --filter discord-bot docker:build` | Builds the image as `veyra-discord-bot` from the repo root |
| `pnpm --filter discord-bot docker:start` | Runs it detached as `veyra-discord-bot` with `--env-file .env` |

The standalone `docker:start` expects an `.env` file in `apps/discordBot` because
that is the directory from which the filter runs the script.

### NestJS API

`apps/server/Dockerfile` is a two-stage image using `node:24-alpine` for both
stages and pnpm 12.23.0 via Corepack. The `build` stage copies the root manifests,
the API's `package.json`, `nest-cli.json` and tsconfigs, plus the manifests of the
two declared workspace packages, before running
`pnpm install --frozen-lockfile --filter api... --ignore-scripts`. Sources are
copied afterwards, then `shared`, `database` and `api` are built in that order and
`pnpm --filter api --prod deploy /out` creates the production tree with the built
workspace packages injected. Its `COPY` instructions use `apps/server/...`, so the
image builds from the renamed directory. The npm package is now named `server`,
so those `--filter api` selectors no longer match a workspace project and the
image build currently fails until they are updated. The `runtime` stage copies
`/out` into `/app`, sets `NODE_ENV=production`, switches to the non-root `node`
user, exposes port `3000` (the literal listen port in `main.ts`) and runs
`node dist/main.js`. No `.env` file is baked in: `HOST`, the required OAuth client
values and the optional Observe credentials come from Compose; `PORT` is not
passed because the application no longer reads it.

### Website

`apps/site/Dockerfile` uses a `node:24-alpine` build stage with the repository
root as context. It copies the root manifests, `packages/shared` (needed for
the frozen-lockfile install), the site sources and
`docs/brand-identity/tokens/tokens.css` (imported by `globals.css` through a
relative path), then runs `pnpm install --frozen-lockfile --ignore-scripts`. The
site declares no workspace dependency and its only API route is dependency-free,
so no package build, Prisma generation or connection string is needed. Finally
`pnpm --filter site --prod deploy /out` creates the production tree. When
Turbopack emits hashed external packages under `.next/node_modules`, the
Dockerfile copies them into `/out` and adjusts their relative links for the
shallower path; the current fully prerendered build emits no such directory, so
that step is skipped. The runtime stage starts `node_modules/.bin/next start`.

### Reverse proxy

`nginx/Dockerfile` is based on `nginx:1.30-alpine` and copies `nginx/nginx.conf` to
`/etc/nginx/conf.d/default.conf`. It exposes ports 80 and 443. The compose build
context for this image is `./nginx`, not the repository root.

## Compose stack

`docker-compose.yaml` defines a `veyra-net` bridge network and a named volume
`veyra_db`.

| Service | Image / build | Environment | Healthcheck |
| --- | --- | --- | --- |
| `db` | `postgres:18-alpine` | `POSTGRES_USER` (default `root`), `POSTGRES_PASSWORD` (required), `POSTGRES_DB` (default `veyra-main`) | `pg_isready` every 5s |
| `server` | `apps/server/Dockerfile`, root context, `target: runtime`, container `veyra-server` | `NODE_ENV` (default `production`), `HOST=0.0.0.0`, `DATABASE_CONNECTION_STRING`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (all required), optional `OBSERVE_APP_KEY`, `OBSERVE_APP_SECRET`, `OBSERVE_SERVICE_ID`; no `PORT` is passed, the app listens on `3000` | `wget -qO- http://127.0.0.1:3001/` every 10s, 45s `start_period` (targets nginx's upstream port, not the app's listen port) |
| `site` | `apps/site/Dockerfile`, root context | `NODE_ENV` (default `production`), `HOSTNAME=0.0.0.0` | `wget -qO- http://127.0.0.1:3000/api/health` every 10s |
| `migrate` | `packages/database/Dockerfile.migrate`, root context, one-shot | `DATABASE_CONNECTION_STRING` (required) | None |
| `nginx` | `nginx/Dockerfile`, `./nginx` context | None | None |
| `discord-bot` | `apps/discordBot/Dockerfile`, root context, `target: runtime` | `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` (both required), `NODE_ENV` (default `production`) | None (no HTTP server) |

All services use `restart: unless-stopped` except the one-shot `migrate` job. The
`migrate` and `site` services wait for `db` to be healthy; `server` waits for `db`
to be healthy and for `migrate` to complete successfully; `nginx` and
`discord-bot` wait for `site` to be healthy, and `nginx` also waits for `server`
to be healthy.
nginx publishes `80:80` and `443:443`; the API is no longer published on the host,
so every external request — site and API alike — enters through the TLS listener.

Root-level stack scripts:

| Command | Effect |
| --- | --- |
| `pnpm run docker:up` | `docker compose up --build` |
| `pnpm run docker:down` | `docker compose down` (the named volume is preserved) |
| `pnpm run docker:build` | `docker compose build` |
| `pnpm run docker:recreate` | Down, `build --no-cache`, then `up -d` |

The site container needs no secrets: the health handler reads no environment
variable, so its healthcheck starts with only `NODE_ENV` and `HOSTNAME`. See
[Configuration](./configuration.md#environment-variables) for every variable and
placeholder examples.

## Reverse proxy configuration

`nginx/nginx.conf` defines two `upstream` groups: `veyra_site` (`site:3000`) and
`veyra_server` (`server:3001`). Port 80 is a default server that only returns
`301 https://$host$request_uri`, so no application route is served over plain HTTP.
The port 443 block terminates TLS and has three locations:

| Location | Upstream | Behavior |
| --- | --- | --- |
| `= /api/health` | `veyra_site` | Exact match preserves the site's existing liveness contract |
| `= /api` | none | `301` to `/api/` so the bare prefix does not fall through to the site |
| `/api/` | `veyra_server/` | API prefix; the trailing slash strips `/api/`, so `/api/` reaches the API's `GET /` and `/api/<name>` reaches `/<name>` upstream |
| `/` | `veyra_site` | The Next.js frontend and its routes |

The `$connection_upgrade` map and the proxy headers (`Host`, `X-Real-IP`,
`X-Forwarded-For`, `X-Forwarded-Proto`, `Upgrade`, `Connection`) are defined once at
server level, so both upstreams receive them and WebSocket/streaming upgrades work
without leaking `Connection: upgrade` onto plain requests. `X-Forwarded-Proto` is
`https` for every proxied request, which keeps generated URLs and secure cookies
consistent with the public origin.

The TLS block uses `TLSv1.2`/`TLSv1.3` with ECDHE-GCM suites and server cipher
ordering disabled in favor of the client's. The `ssl/` directory is mounted
read-only at `/etc/nginx/ssl` and contains `fullchain.pem` and `privkey.pem`; both
are gitignored. The local pair is self-signed (`CN=localhost`), so clients must
trust it or use `curl -k`. See [`ssl/README.md`](../ssl/README.md) for replacement
with a real CA certificate.

## Resolved blockers and remaining limitations

Six defects that previously prevented the stack from running were fixed:

1. **Application image builds.** The API and bot Dockerfiles copy the full
   `shared` and `database` workspaces so their `workspace:*` dependencies resolve
   during the frozen-lockfile install and `pnpm deploy` can pack the injected
   copies with their `prepack` builds; the site declares no workspace dependency.
   Both Dockerfiles now read the API sources from `apps/server`.
2. **nginx startup.** The `$connection_upgrade` map is active, so the active server no
   longer references an undefined variable.
3. **Bot health.** The impossible HTTP probe on port 3001 was removed; the bot has no
   HTTP server, so no health status is reported for that service.
4. **Brand tokens in the image.** `.dockerignore` re-includes
   `docs/brand-identity/tokens/tokens.css` and the site Dockerfile copies it to the
   path imported by `globals.css`.
5. **Workspace build order.** The bot image runs `pnpm -r run build` over the
   copied `shared`, `database` and `discord-bot` packages, so the `dist/` files
   targeted by `exports` exist and the generated Prisma client is available to the
   packed workspace copy. The site builds only itself.
6. **Deployed runtime artifacts.** After `pnpm deploy`, the site conditionally
   restores Turbopack's hashed external packages when the build emits them; the
   copy is guarded because the current build emits no `.next/node_modules`.

Remaining limitations: the API listens on `3000` while nginx and the Compose
healthcheck target `3001`, and `apps/server/Dockerfile` still filters on the old
package name `api`; both must be reconciled before the stack can run. The local
certificate is self-signed, so browsers require an
explicit trust exception until a CA-issued pair is installed. `server_name` is `_`
(catch-all), since the project does not define a public domain. The Better Auth
fields in the Prisma schema still have no SQL migration. `nginx -t` resolves
upstreams at configuration load time, so it only succeeds while containers
resolvable as `site` and `server` exist on the compose network;
`docker compose exec nginx nginx -t` inside a running stack is the reliable check.

## Operational notes

- No application secret is stored in the repository. Supply credentials through the
  root `.env` for Compose or through `apps/discordBot/.env` for standalone runs; use
  placeholders in documentation and examples.
- Logs written by the bot's shared logger go to `logs/app-<date>.log` under the
  process working directory, not to stdout alone. The compose bot service does not
  mount a log volume, so those files live inside the container filesystem.
- Database schema changes are managed with the `database` package scripts;
  apply the committed migration before expecting the models to exist. See
  [Data model and storage](./data-model.md).

## Related documents

- [Development workflow](./development.md#docker)
- [Configuration](./configuration.md#container-configuration)
- [Architecture](./architecture.md#deployment-topology)
- [Documentation index](./README.md)
