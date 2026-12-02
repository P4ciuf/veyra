# Development workflow

This document covers local setup, Git hooks, quality commands, and continuous integration.

For a shorter entry point see [Getting started](./getting-started.md). The module
surfaces are described in [Modules and API reference](./modules.md), the schema in
[Data model and storage](./data-model.md), the environment variables in
[Configuration](./configuration.md), the test inventory in [Testing](./testing.md),
the container specifics in [Deployment and operations](./deployment.md), and the
component map in [Architecture](./architecture.md).

## Prerequisites

- Node.js 24 or newer (CI uses Node.js 24, matching the bot Dockerfile).
- pnpm 12.23.0. The version is pinned in the `devEngines` field of the root `package.json`; CI pins the same 12.23.0.
- Git, required by Husky to install the hooks.

## Install dependencies

```sh
pnpm install
```

The root `prepare` script runs `husky`, which sets `git config core.hooksPath` to `.husky/_`.
Husky hook files are versioned in `.husky/` while the generated `.husky/_/` directory is ignored.
The workspace packages also run their own `prepare` scripts during install: `shared` builds
`dist/`, and `database` runs its `build` script (whose `prebuild` step runs
`prisma generate`). Neither script invokes a nested `pnpm i`, so installs are not recursive.

## Building the packages

`shared` and the bot compile with plain `tsc`, `database` with
`tsc -p tsconfig.build.json`, `server` with `nest build`, and all four emit into a
gitignored `dist/` directory; the site uses `next build`:

```sh
pnpm -r build
```

The build order matters: the bot resolves `shared` through `shared/dist`. A fresh
`pnpm install` already runs the workspace `prepare` scripts, so `shared` is built and
`database` has run `prisma generate` plus `tsc`; if `shared/dist` is deleted manually,
rebuild it with `pnpm --filter shared build` (or `pnpm -r build`) before running
`typecheck`, `dev`, or `start`. `pnpm -r build` runs the packages in topological order
(shared and database before `server`, the bot and the site).

`database/tsconfig.build.json` sets `rootDir: "src"` and inherits `outDir: "dist"`,
so the build emits `dist/index.js` and `dist/index.d.ts`, which are exactly the paths
declared in `main`, `types`, and `exports`. Its script removes `dist/` first to avoid
stale files from earlier layouts. `shared` and the bot do not clean their output, so
remove stale files manually after renaming or deleting sources in those packages.

## Package distribution

Both publishable packages use a `files` whitelist and a `prepack` build, so their
tarballs contain their declared files, `package.json`, and the `LICENSE` that pnpm
picks up from the repository root:

| Package | `files` / `prepack` | What the tarball contains |
| --- | --- | --- |
| `shared` | `files: ["dist"]`, `prepack: pnpm run build` | `dist/` (including `dist/utils`) and `package.json`. |
| `database` | `files: ["dist", "generated"]`, `prepack: pnpm run build` | `dist/` with top-level `index.*`, `env.*`, `setup.*`, `hash.*`, `client.*` plus `repository/` and `types/` subdirectories, and the custom-output Prisma client under `generated/`. |

`pnpm pack` runs `prepack` for both packages, so the archive contains a fresh, flat
build whose paths match `main`, `types`, and `exports`. The `database` package also
exports `./prisma`, pointing at `generated/client/index.js`, and ships that client
because `prepack` runs `prisma generate`. The runtime still reads
`DATABASE_CONNECTION_STRING` (the Prisma CLI reads it through `prisma.config.ts`),
so a packed `database` ships a generated client but no connection.

Inspect an archive without publishing:

```sh
mkdir -p /tmp/veyra-packs
(cd packages/shared && pnpm pack --pack-destination /tmp/veyra-packs)
(cd packages/database && pnpm pack --pack-destination /tmp/veyra-packs)
tar -tzf /tmp/veyra-packs/shared-0.1.1.tgz
tar -tzf /tmp/veyra-packs/database-1.0.1.tgz
```

`pnpm-workspace.yaml` enables `injectWorkspacePackages`, so `pnpm deploy` and package
installation use the packed representation of workspace dependencies and therefore
respect `files` where a package defines it. During normal development pnpm may still
deduplicate workspace dependencies to symlinks; a symlinked package exposes its whole
workspace directory, which is expected and does not affect packed artifacts.

## Running the bot

- Watch mode from source: `pnpm --filter discord-bot dev` (the package name is
  `discord-bot`, the folder is `apps/discordBot`).
- Compiled output: `pnpm --filter discord-bot start`, which runs `node dist/main.js`
  and requires `pnpm -r build` first.

Both require `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` (create
`apps/discordBot/.env`; the variable names are documented in the root
`.env.example`); without them the process exits with a non-zero status right
after startup.

## Docker

A multi-service stack is defined in the root `docker-compose.yaml`:

- `db` — `postgres:18-alpine` with a persistent named volume mounted at
  `/var/lib/postgresql` (the PostgreSQL 18 image keeps `PGDATA` in a versioned
  subdirectory of that path) and a `pg_isready` healthcheck.
- `server` — the NestJS service (npm package `server`) built from
  `apps/server/Dockerfile` with `target: runtime`; the application listens on
  port `3000`, is not published on the host and is reachable publicly only through
  nginx at `/api/`. nginx and its healthcheck probe `http://127.0.0.1:3001/`, so
  that port mismatch currently prevents a healthy stack.
- `site` — the Next.js website built from `apps/site/Dockerfile`; the build context is
  the repository root, and the image runs `next start` from a `pnpm deploy --prod`
  output directory.
- `nginx` — HTTPS reverse proxy built from `nginx/Dockerfile` (the config lives in
  `nginx/nginx.conf`). Port 80 only redirects to HTTPS; the port 443 server uses the
  mounted `ssl/` pair and proxies `/` to `veyra_site` (`site:3000`) and `/api/` to
  `veyra_server` (`server:3001`) on the `veyra-net` compose network. The `/api/`
  location strips its prefix via `proxy_pass http://veyra_server/;`, while an exact
  `/api/health` location keeps the site's probe on the frontend upstream. Proxy
  headers and `$connection_upgrade` (from the active `map`) are inherited by every
  location.
- `migrate` — one-shot Prisma migration job built from
  `packages/database/Dockerfile.migrate`; it waits for a healthy `db` and uses
  `DATABASE_CONNECTION_STRING` from the root `.env`.
- `discord-bot` — bot runtime built from `apps/discordBot/Dockerfile` with
  `target: runtime`, containing the compiled `dist/` plus production dependencies
  (the injected workspace `shared` and `database` included). The bot Dockerfile
  copies `packages/shared`, `packages/database` and `apps/discordBot`, installs with
  `--ignore-scripts`, runs `pnpm -r run build` over the copied packages and then
  deploys the production tree with the generated Prisma client. The site
  needs `docs/brand-identity/tokens/tokens.css` and conditionally restores
  Turbopack's hashed externals, but declares no workspace dependency and builds
  no Prisma client.
  The bot has no healthcheck because it exposes no HTTP server.

### Preparing the stack

1. Copy `.env.example` to `.env` at the repository root. `POSTGRES_*` is interpolated
   by Compose into the db service (environment and healthcheck) and
   `DATABASE_CONNECTION_STRING` into the `migrate` job. The `site` service needs no
   credentials: its only API is the dependency-free health probe. `DISCORD_TOKEN`,
   `DISCORD_CLIENT_ID`, and `NODE_ENV` are injected into the bot container. With
   placeholder Discord credentials the bot logs the login error instead of crashing;
   the `unless-stopped` policy restarts it if the process exits.
 2. Place the TLS certificate pair in `ssl/` (`fullchain.pem`, `privkey.pem`, mounted
    read-only at `/etc/nginx/ssl`); see `ssl/README.md` for a self-signed command for
    local testing. The active HTTPS server reads both files at nginx startup, so a
    missing pair prevents the proxy from starting. Use `curl -k` with the bundled
    self-signed certificate, or install a CA-issued pair for a real deployment.

### Stack commands

| Command | Description |
| --- | --- |
| `docker compose config` | Validates the merged compose file. |
| `docker compose build` | Builds the server, migrate, nginx, site, and discord-bot images. |
| `docker compose up -d` | Starts the stack; nginx waits for a healthy `site` and `server`. |
| `docker compose exec nginx nginx -t` | Tests the nginx configuration inside the running container. |
| `docker compose down` | Stops the stack; the named db volume is preserved. |

The previously documented blockers are fixed: nginx defines `$connection_upgrade`,
the bot's impossible HTTP healthcheck was removed and the bot image now copies the
`database` workspace needed by `pnpm deploy`. HTTPS is enabled on port 443 and port
80 only redirects to it; the API is proxied at `/api/` instead of being published
on the host.

nginx resolves `proxy_pass` upstreams when the configuration is loaded, so `nginx -t`
succeeds only while containers resolvable as `site` and `server` exist on the compose
network. Inside a running stack `docker compose exec nginx nginx -t` is the reliable
check; for an isolated image test, attach placeholders with
`docker run --rm -d --network veyra_veyra-net --network-alias site alpine:3 sleep 60`
and a second one with `--network-alias server`.

## Code documentation conventions

Comments and documentation are written in English. Every exported function,
class, interface, type and enum in the workspace and test sources has JSDoc that
describes real behavior, side effects, edge cases and error conditions; reusable
private helpers are documented the same way. Prisma models and enums use `///`
documentation comments. Inline comments are reserved for non-obvious algorithms,
workarounds, intentional oddities and architectural decisions — a comment that
only restates the code is noise. `.sql` migrations are excluded from this
convention. Keep comments and docs in sync with the code in the same change.

## Quality commands

| Command | Description |
| --- | --- |
| `pnpm run lint` | Runs ESLint over the repository. Prettier violations are reported as ESLint errors for TypeScript files. |
| `pnpm run format` | Rewrites supported files with Prettier. Files listed in `.prettierignore` are skipped. |
| `pnpm run typecheck` | Type-checks `apps/discordBot`, `apps/server`, `packages/shared`, `packages/database`, `tests/` and `apps/site` with the `tsc` binary. |
| `pnpm run test` | Runs the Vitest suite once over the `tests/` directory. |
| `pnpm run test:watch` | Runs Vitest in watch mode. |
| `pnpm run test:coverage` | Runs Vitest once with V8 coverage. |

`pnpm run lint` and `pnpm -r build` pass. `pnpm run typecheck` currently fails on
three `PORT` accesses in `tests/apps/server/environment.test.ts`, and the 62-file,
342-test Vitest suite has 11 failures in three files (see
[Testing](./testing.md)). `eslint.config.mjs` excludes the generated Prisma client and
the local `.opencode/` tool artifacts. The catalog-bot input types were aligned
with `BotVersion.repositoryUrl` after the destructive migration `20261128120000`.
The
`prefers-reduced-motion` block in `docs/brand-identity/tokens/tokens.css` uses
`!important` deliberately; the `css/no-important` rule is disabled in
`eslint.config.mjs`.

## Tests

The Vitest suite lives in the root-level `tests/` directory, outside the workspace
packages so it is neither compiled by them nor auto-loaded by the bot's loader.

- Run everything with `pnpm run test`, or a single file with `pnpm exec vitest run <path>`.
- The loader tests exercise real fixture modules committed under
  `tests/apps/discordBot/core/fixtures/`; they are imported through `file://` URLs
  with a cache-busting query and transformed by Vitest/Vite, which strips the
  TypeScript types at load time.
- The entrypoint tests (`tests/apps/discordBot/main.test.ts`) replace every collaborator
  of `main.ts` with `vi.mock` (loader, Discord client, `ENV`, shutdown, shared logger)
  and re-import the module fresh in each test, because the whole boot sequence runs at
  import time. The mocked specifiers use the `.js` extension, which Vite maps onto the
  `.ts` sources; `process.exit` is mocked as a no-op so an unexpected exit cannot kill
  the Vitest worker, and the missing-credentials test overrides it with a throwing
  implementation to reproduce the real halting behavior.
- The test-only `resolve.alias` entries in `vitest.config.js` map `shared` to its
  TypeScript source (so the suite does not depend on the gitignored `shared/dist`
  build), `discord.js`, `dotenv`, `@prisma/*` and `argon2` to the workspace packages
  that install them, React to the site's copy, and `next/font/google` to its build stub.
  The comments in the config explain each alias.
- `tests/tsconfig.json` uses the same `esnext`/`bundler` resolution and React type
  aliases as `apps/site`, plus the DOM library and `allowImportingTsExtensions`, so
  the site component tests typecheck cleanly. It serves both ESLint's type-aware
  `projectService` and the `tests/` leg of `pnpm run typecheck`.
- The shared-logger tests run against real winston transports pointed at a throwaway
  directory under `/tmp/opencode` and capture console output with stream spies; the
  Vitest worker is a separate process, so the temporary `chdir` stays local to that file.
- With `test:coverage`, fixture modules imported through `file://` URLs cannot be
  attributed reliably by the V8 remapper and show low or zero rows; the coverage of
  `apps/discordBot/src`, `shared/src/utils`, `database/src` (except the barrel), and
  the site TypeScript modules is the meaningful number. The same artifact applies to
  `shared/src/index.ts`, executed through the `shared` alias (see
  `tests/shared/index.test.ts`), and `database/src/index.ts`: both barrels contain
  only re-export statements, so no executable statements are attributed to them.
  `apps/site/src/app/globals.css` is also reported at `0%` because it is a
  stylesheet, not executable code.

## Git hooks

Husky installs two hooks:

- `pre-commit` runs `lint-staged`. Staged JavaScript/TypeScript files are fixed with ESLint and Prettier; staged JSON, JSONC, and CSS files are formatted with Prettier.
- `pre-push` runs `pnpm run typecheck` and then `pnpm run test`.

Bypass a hook only in emergencies with `git commit --no-verify` or `git push --no-verify`; CI will still run the same checks.

## Continuous integration

`.github/workflows/ci.yml` runs on pushes to `main` and on every pull request:

1. Checkout the repository.
2. Install pnpm 12.23.0 (the version pinned in `.github/workflows/ci.yml`, in `devEngines` and in the Docker images) and Node.js 24 with the pnpm store cache.
3. Install dependencies with `pnpm install --frozen-lockfile`.
4. Run `pnpm run lint`.
5. Run `pnpm run typecheck`.
6. Run `pnpm -r build`.
7. Run `pnpm run test`.

The `quality` job has a 10-minute timeout, read-only repository permissions, and cancels superseded runs on the same ref.

`.github/workflows/release.yml` handles versioning separately: it opens a version pull request with `pnpm run version` when changesets exist and does nothing when there are none. Tagging is a manual, approval-gated step (`pnpm run release`). See [Versioning and releases](./versioning-and-releases.md).

## TypeScript 6 and 7 side-by-side

TypeScript 7 does not expose the compiler API that typescript-eslint needs. The repository therefore follows the official side-by-side setup:

- `typescript` is aliased to `@typescript/typescript6`, which provides the TypeScript 6 API used by typescript-eslint. Its binary is `tsc6`.
- `@typescript/native` is an alias of TypeScript 7 and provides the `tsc` binary used by `pnpm run typecheck`.

Do not point `typescript` back to a TypeScript 7 release until typescript-eslint supports the TypeScript 7 API, otherwise ESLint exits before linting.

## Troubleshooting

- Hooks do not run: run `pnpm run prepare` and confirm that `git config core.hooksPath` returns `.husky/_`.
- ESLint reports `typescript-eslint does not support TS 7.0`: the dependency aliases described above are missing or the lockfile was changed; run `pnpm install`.
- Prettier skips a file: check the matching pattern in `.prettierignore` (for example `docs/`, `*.yml`, and `Dockerfile*` are intentionally excluded).
