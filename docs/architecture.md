# Architecture

This document describes how the Veyra repository is organized, what each workspace
package does, and how the pieces connect at runtime. It is a description of the code
that exists today. The target product and its planned features are in the root
[README.md](../README.md) and [ROADMAP.md](../ROADMAP.md); most of those features are
not implemented yet.

For the public surface of each module, see [Modules and API reference](./modules.md).
For the database tables, see [Data model and storage](./data-model.md). For environment
variables and build/tool configuration, see [Configuration](./configuration.md).

## Repository shape

Veyra is a pnpm workspace (`pnpm-workspace.yaml`). Five application/library
packages are defined, plus the private root unit `veyra`:

| Workspace directory | Package name | Role | Current state |
| --- | --- | --- | --- |
| `apps/server` | `server` | NestJS API service | Minimal scaffold with validated `@nestjs/config` configuration, explicit host binding, a fixed listen port and a root liveness route; Observe telemetry is optional. The directory was renamed from `apps/api` and the npm package was renamed to `server` |
| `apps/discordBot` | `discord-bot` | Official Discord bot | Runnable skeleton: env validation, module auto-loading, login, graceful shutdown |
| `apps/site` | `site` | Official website | Next.js 16 app: public pages with a shared navbar/footer, a docs category and the health endpoint (the site's only API) |
| `packages/shared` | `shared` | Cross-package utilities | Winston logger facade, imported by the bot as `import { logger } from "shared"` |
| `packages/database` | `database` | Prisma data layer | Generated client, PostgreSQL driver adapter, lazy `prisma` singleton and typed repositories; no application imports it today |

The bot declares `shared` and imports it; it also declares `database` without
importing it. The API declares both workspace packages without importing them
yet, so its image builds them before deploying production dependencies. The site
declares only `next`, `react` and `react-dom`. The `database` package is kept for
its repository layer and its own tests. There are no other workspace packages.

Supporting directories at the repository root:

| Directory | Purpose |
| --- | --- |
| `tests/` | Root-level Vitest suite and loader fixture modules |
| `schemas/` | Machine-readable JSON Schema for the `veyra.json` submission manifest |
| `docs/` | All project documentation (this directory) |
| `.github/workflows/` | CI workflow |
| `.husky/` | Git hook scripts |
| `nginx/` | Reverse-proxy image and configuration for the compose stack |
| `ssl/` | TLS certificate directory and its README |

Catalog bot sources are not kept in this workspace: each bot lives in its own
GitHub repository, and each version of a bot lives on its own branch in that
repository. The catalog references a bot through the repository URL and the
version declared by the manifest at the branch root; see the
[metadata specification](./specifications/bot-metadata.md#2-file-location-and-naming).

## Component map

```mermaid
graph TD
    A[apps/discordBot/src/main.ts] --> B[config/env.ts]
    A --> C[core/loader.ts]
    A --> D[core/client.ts]
    A --> E[core/shutdown.ts]
    C --> D
    C --> F[commands, events, handlers/...]
    C --> G[types/interactions.ts]
    A --> H[shared]
    D --> I[discord.js Client + gateway]
    J[apps/site] --> K[GET /api/health]
    J --> L[Next.js App Router]
    M[packages/database repositories] --> N[Prisma 7 + @prisma/adapter-pg]
    N --> O[PostgreSQL]
    A -. declared dependency, not imported .-> M
    P[nginx :443 TLS] -->|/| J
    P -->|/api/| Q[apps/server NestJS service]
    Q --> R[GET / liveness probe]
```

The dashed edge is a dependency declaration without an application import: the bot
declares `database` but does not use it. The site has no workspace dependency at
all; the Prisma layer is exercised by the root-level tests only.

## Bot startup and runtime flow

1. `apps/discordBot/src/main.ts` imports the `ENV` snapshot. If `ENV.clientId` or
   `ENV.token` is missing, it logs an error, starts `shutdown()` without awaiting it,
   and calls `process.exit(1)`.
2. With credentials present, `Loaders().LoadAll()` runs. It scans five directories
   under the bot's `src/` tree in a fixed order: `handlers/buttons`, `commands`,
   `events`, `handlers/menus`, `handlers/modals`. Each existing directory is walked
   recursively; files ending in `.ts` or `.js` are dynamically imported.
3. Each imported module is validated by the matching loader and either stored in one
   of the four `dsClient` collections (`commands`, `buttons`, `menus`, `modals`) or,
   for events, subscribed with `client.on` / `client.once`. Invalid modules are logged
   and skipped rather than crashing the process. The `src/events/interactionCreate.ts`
   module subscribes the central dispatcher to incoming interactions.
4. `registerCommands()` publishes the JSON of the loaded slash commands through
   Discord's REST API. A failure is logged and does not block the gateway login.
5. `dsClient.login(ENV.token)` connects to Discord. Failures (for example, a
   disabled privileged intent) are logged by the boot `try`/`catch`; the process is
   not rethrown.
6. `SIGINT` and `SIGTERM` call `shutdown()`, which destroys the shared client.
   `SIGTERM` also sets `process.exitCode = 1`.

One limit remains in the current skeleton: the interaction directories
(`src/commands` and `src/handlers/{buttons,menus,modals}`) do not exist in the
repository, so a fresh boot warns about those four paths and loads no user-facing
handlers. The event directory now exists with the dispatcher bridge, and the
dispatcher plus REST registration mean any module added to those directories is
reachable from Discord.

## Website runtime flow

`apps/site` is a Next.js 16 App Router application. `src/app/layout.tsx` provides
the root layout (metadata, Geist font CSS variables, global stylesheet) and a
shared shell: skip link, navbar, main landmark and footer. The landing page lives
in the `(home)` route group at `/`, alongside public routes for features,
support and legal policies. A custom `not-found.tsx` handles unknown URLs. The
`/docs` route group adds a docs layout
with a collapsible sidebar and user-facing guides registered in
`src/content/docs-nav.ts`. Shared content (navigation, footer links, placeholder
reviews) lives in `src/content/`, and reusable UI lives in `src/components/`. The
SEO routes (`robots.ts`, `sitemap.ts`) and a custom `not-found.tsx` are static
App Router routes; per-page metadata is built by `src/content/seo.ts` from the
optional `NEXT_PUBLIC_SITE_URL`. The navbar exposes the documented submission
guide and a disabled Dashboard action, since no dashboard route exists. The
only API route is `src/app/api/health/route.ts`: it returns
`Response.json({ ok: true })` with status 200 and is used by the compose
healthcheck for the `site` service. The authentication, registration and
linked-provider routes, their UI pages, forms and shared form helpers were
removed with the API removal.

The Next.js configuration enables `cacheComponents`, `partialPrefetching`, and a
Turbopack rule that processes `*.css` with `@tailwindcss/turbopack`, excluding
`*.module.css` so CSS Modules keep Next's generated class-name mapping.

## Shared utilities

`shared/src/index.ts` re-exports a single `logger` facade implemented with Winston.
The logger is configured at import time with a coloured console transport and a
daily-rotating file transport. Log files are written to `logs/app-<date>.log` under
the process working directory; the file transport accepts `warn` and `error`
records and keeps seven days of history. `debug` messages are emitted only when the
module was imported with `NODE_ENV=development`.

## Data layer flow

`packages/database/src/index.ts` re-exports the generated Prisma surface through
`src/client.ts`, the single relay to the custom-output client in
`generated/client`, plus `PrismaPg`, the `prisma` singleton, the Argon2id helpers
and the typed repositories. `@prisma/client` is not re-exported: with a custom
output it is only a facade pointing at an ungenerated directory, and adding it
to the barrel would duplicate every member (TS2308). The singleton lives in
`src/setup.ts` and is lazily initialized: on
the first property access it reads `DATABASE_CONNECTION_STRING`, builds a `PrismaPg`
adapter, and constructs one `PrismaClient`. Importing the barrel has no such side
effects; the guard throws on first use when the connection string is missing or
empty. The Prisma CLI configured in `prisma.config.ts` reads the same variable
from the host environment. See
[Configuration](./configuration.md#database-variables-in-detail) and
[Data model and storage](./data-model.md).

## Deployment topology

`docker-compose.yaml` defines six services on the `veyra-net` bridge network:
`db` (PostgreSQL 18), a one-shot `migrate` job, `server`, `site`, `nginx` (reverse
proxy) and `discord-bot`. Builds for the three applications use the repository
root as context and their own Dockerfiles; all images compile in a
`node:24-alpine` build stage and deploy production dependencies into a
`node:24-alpine` runtime stage without baking in `.env` files. The site image
also carries the brand token stylesheet imported by `globals.css`; the bot and
API images build `shared` and `database` first. The API runtime runs as the
unprivileged `node` user, listens on port `3000` in code and has no host port
publication: nginx is its only public entry point and currently proxies `/api/`
to `server:3001`.
The site no longer needs a generated Prisma client, so it builds only itself and
restores Turbopack's hashed externals after `pnpm deploy` only when the build
emits them.

The Compose service, its container, the nginx upstream and the npm package are
all named `server`; the root `typecheck` script and both application Dockerfiles
use the `apps/server` directory. Lint and `pnpm -r build` pass, but the current
`PORT` refactor leaves `typecheck` and 11 Vitest cases failing (see
[Testing](./testing.md)). The server Dockerfile still filters on `api`, so that
image build is also broken until the filter matches the renamed package.

Earlier blockers were fixed: both application Dockerfiles now copy the workspace
sources, nginx defines `$connection_upgrade` in an active `map`, and the bot has no
healthcheck because it exposes no HTTP server. HTTPS is now enabled on port 443
with the mounted `ssl/` pair, while port 80 only redirects to it. See
[Development workflow](./development.md#docker) for the full analysis and stack
commands, and [Deployment and operations](./deployment.md) for the container details.

## Relationship to the product plan

The distribution wizard, catalog, submissions, tickets, reviews, private testing,
and the 72-hour download flow are described in the root README and the roadmap.
None of them is implemented in application code today. The only API implemented in
`apps/site` is the health probe; see [Internal API notes](./api_documentation.md).
The catalog model is one GitHub repository per bot and one branch per version;
no code fetches those repositories or selects a version branch yet. The only contract
that has been materialized for those future features is the `veyra.json` manifest:
its [specification](./specifications/bot-metadata.md) and
[JSON Schema](../schemas/bot-metadata.schema.json). There is no submission or
validation code that consumes the schema yet.

## Related documents

- [Modules and API reference](./modules.md)
- [Data model and storage](./data-model.md)
- [Configuration](./configuration.md)
- [Development workflow](./development.md)
- [Testing](./testing.md)
- [Deployment and operations](./deployment.md)
- [Documentation index](./README.md)
