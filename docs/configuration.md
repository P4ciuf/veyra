# Configuration

This document lists every configuration input in the repository and where it is
read. Values below are placeholders: never commit real credentials, tokens, or
private configuration values.

## Toolchain versions

| Requirement | Source |
| --- | --- |
| Node.js 24 | CI workflow and the application Dockerfiles use `node:24-alpine`; README documents 24+ |
| pnpm 12.23.0 | `devEngines.packageManager` in the root `package.json` and `corepack prepare` in all three application Dockerfiles |

Use pnpm only; npm and yarn are not supported by the workspace configuration. The
`devEngines` entry uses `onFail: download`, so a mismatched local pnpm is replaced
automatically. The CI workflow pins the same pnpm 12.23.0 version.

## Environment variables

The root [`.env.example`](../.env.example) is the template for the Docker Compose
stack. Copy it to a root `.env` before using Compose. There is no
`apps/discordBot/.env.example`; for local bot runs create `apps/discordBot/.env`
manually. The file in `docs/bot-standard/.env.example` is a template for catalog
bots, not for this repository's official bot.

| Variable | Consumer | Required | Purpose |
| --- | --- | --- | --- |
| `DISCORD_TOKEN` | `apps/discordBot/src/config/env.ts`; Compose passes it to the bot container | Yes, for the bot | Discord bot token used by `dsClient.login()`. The process exits with status 1 when it is missing. |
| `DISCORD_CLIENT_ID` | `apps/discordBot/src/config/env.ts` via `process.env`; Compose passes it to the bot container | Yes, for the bot | Discord application id, checked for presence by the bot (no command registration consumes it there). |
| `DISCORD_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | API `validateEnvironment` via `ConfigService`; Compose passes them to `server` | Yes, for Compose | OAuth client values validated and normalized by the API. No route consumes them yet. |
| `NODE_ENV` | `apps/discordBot/src/config/env.ts`, `packages/shared/src/utils/logger.ts` and the API's `validateEnvironment`; Compose passes it to `server`, `site` and `discord-bot` | No | Defaults to `production`. The API accepts only `development`, `production` or `test`. Set to `development` to enable `debug` logging in the bot. |
| `NEXT_PUBLIC_SITE_URL` | `apps/site/src/content/site.ts` | No | Public origin used for canonical URLs, Open Graph, `robots.txt` and `sitemap.xml`. Falls back to the documented placeholder `https://veyra.example`; set it to the real domain in production. |
| `DATABASE_CONNECTION_STRING` | `packages/database/src/env.ts` and `packages/database/prisma.config.ts`; Compose passes it to `server` and `migrate` | Yes, for Compose and database work | PostgreSQL connection string for the Prisma driver adapter and the Prisma CLI. The API validates it when present but does not query the database yet; the site does not receive it. |
| `HOST` | API `validateEnvironment` via `ConfigService` | No | Interface the API binds to, default `0.0.0.0`; Compose sets it explicitly for container access. |
| `BACKEND_HOST` | None | No | Present in `.env.example` but not read by any application; the API reads `HOST` instead. |
| `PORT` | None | No | No longer read by the API: `main.ts` passes the literal `3000` to `app.listen()`. nginx and the Compose healthcheck still target `3001`, so the two values currently disagree. |
| `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET` | API `ObserveModule.forRootAsync` via `ConfigService` | No | Observe ingestion credentials. Without them the agent reports that it is unconnected and sends no telemetry. |
| `OBSERVE_SERVICE_ID` | API `ObserveModule.forRootAsync` via `ConfigService` | No | Service name reported to Observe, default `api`. |
| `POSTGRES_USER` | `docker-compose.yaml` (`db` service and healthcheck) | No | Defaults to `root`. |
| `POSTGRES_PASSWORD` | `docker-compose.yaml` (`db` service) | Yes, for Compose | Interpolated from the root `.env`; Compose fails when it is undefined. |
| `POSTGRES_DB` | `docker-compose.yaml` (`db` service and healthcheck) | No | Defaults to `veyra-main`. |

The site routes that consumed `NEXTAUTH_*` variables were removed and those
variables are no longer in `.env.example`. The API now validates the Discord,
GitHub and Google client values that Compose passes to `server`, but no route
consumes them, so no callback URL needs to be registered. The health handler
reads no environment variable; the public pages use `siteUrl`, which is derived
from `NEXT_PUBLIC_SITE_URL` when the site is built.

A `.env` file based on the template looks like this (placeholders only):

```dotenv
DATABASE_CONNECTION_STRING=postgresql://<USER>:<PASSWORD>@db:5432/<DATABASE>
POSTGRES_USER=<USER>
POSTGRES_PASSWORD=<PASSWORD>
POSTGRES_DB=<DATABASE>
DISCORD_TOKEN=<DISCORD_BOT_TOKEN>
DISCORD_CLIENT_ID=<DISCORD_APPLICATION_ID>
DISCORD_CLIENT_SECRET=<DISCORD_CLIENT_SECRET>
GITHUB_CLIENT_ID=<GITHUB_CLIENT_ID>
GITHUB_CLIENT_SECRET=<GITHUB_CLIENT_SECRET>
GOOGLE_CLIENT_ID=<GOOGLE_CLIENT_ID>
GOOGLE_CLIENT_SECRET=<GOOGLE_CLIENT_SECRET>
OBSERVE_APP_KEY=<OBSERVE_KEY>
OBSERVE_APP_SECRET=<OBSERVE_SECRET>
OBSERVE_SERVICE_ID=api
BACKEND_HOST=0.0.0.0
NODE_ENV=
```

The template sets `OBSERVE_SERVICE_ID=server`, while the validator's default and
the Compose fallback are `api`; the explicit value passed by Compose wins in a
stack deployment. `BACKEND_HOST` is a leftover template entry with no consumer.

### dotenv loading rules

There are three distinct loading paths; they are not interchangeable:

| Context | Call | File loaded |
| --- | --- | --- |
| Bot runtime | `dotenv.config()` in `apps/discordBot/src/config/env.ts` | `.env` in the process working directory — `apps/discordBot` when started with `pnpm --filter discord-bot` |
| Application runtime with the database package | `process.env` snapshot in `packages/database/src/env.ts` | Host environment supplied by the caller; no file is read |
| Prisma CLI | `process.env` in `packages/database/prisma.config.ts` | Host environment; no package-local `.env` is read |

`dotenv` does not read `.env.local` or `.env.production` in any of these paths. Each
`ENV` object is a snapshot taken at first import; later changes to `process.env` do
not update it.

### API configuration

The API uses a fourth path: `ConfigModule.forRoot({ isGlobal: true, validate })`
calls `validateEnvironment` from `apps/server/src/config/environment.ts`. It reads an
optional `.env` from the process working directory (none is baked into the image),
validates only the variables the API owns and exposes the normalized result through
`ConfigService`. `NODE_ENV` must be `development`, `production` or `test` and
`HOST` must be a non-empty string. All invalid values are reported in one startup
error. Blank credentials become `undefined` instead of empty strings;
`OBSERVE_SERVICE_ID` falls back to `api`, and the Observe agent stays unconnected
without both keys. Other `process.env` values remain accessible through Nest's
merged config. `PORT` is ignored even when supplied: it is neither validated nor
returned.

`main.ts` passes the literal `3000` and the configured `HOST` to `app.listen()`.
The host defaults to `0.0.0.0`. Since nginx (`server:3001`) and the Compose
healthcheck (`127.0.0.1:3001`) still target 3001, the running stack does not match
the application's listen port until one side is changed.
`app.module.ts` configures Observe with `forRootAsync` and `ConfigService` instead
of reading `process.env` while the module is defined.

## Database variables in detail

`packages/database/prisma/schema.prisma` intentionally declares no datasource
`url`. Prisma 7 reads it from `prisma.config.ts`, which sets `datasource.url` from
`DATABASE_CONNECTION_STRING`. At first use, `packages/database/src/setup.ts`
validates the same variable and throws `DATABASE_URL not found in environment
variables` when it is missing or empty. That message is historical; the variable
actually read is `DATABASE_CONNECTION_STRING`. The live `process.env` value wins
over the `ENV` snapshot, which can be captured at build time.

The generator writes the client to `generated/client`, declared as a package
export subpath (`database/prisma`), and `src/client.ts` is the single relay from
which all database modules import Prisma symbols. The barrel
(`packages/database/src/index.ts`) re-exports that surface plus the `prisma`
singleton from `src/setup.ts`. Importing the barrel without a connection string is
safe: the singleton is a proxy that constructs the client only when a property is
read at runtime.

## Workspace and package configuration

`pnpm-workspace.yaml` includes `apps/*` and `packages/*`, sets
`injectWorkspacePackages: true`, allows build scripts for `@prisma/engines`, `argon2`,
`esbuild`, and `prisma`, and declares two security overrides: `effect@3.22.1` (Prisma's transitive
pin is affected by GHSA-7589-6fvf-x4pw) and `minimatch@11.0.1` (GHSA-g3hv-75wg-m249 in
the ESLint toolchain). Both are applied through pnpm 12's `overrides` field in this
file; the older `pnpm.overrides` field in `package.json` is ignored by pnpm 12.

| File | Effect |
| --- | --- |
| `package.json` (root) | Workspace scripts: `lint`, `format`, `typecheck` (all workspace packages, including `apps/server`), `test`, `test:watch`, `test:coverage`, `docker:*`, and `clear:*`; `prepare` installs Husky hooks |
| `apps/server/package.json` | Package name `server`; `build` (`nest build`), `deploy` (`nest deploy`), `start`, `start:dev`, `start:prod` (`node dist/main.js`); declares `@nestjs/config`, `shared` and `database` |
| `apps/discordBot/package.json` | `dev` (tsx watch), `start` (`node dist/main.js`), `build` (tsc), `docker:build`, `docker:start`; declares `shared` and `database` as workspace dependencies |
| `apps/site/package.json` | `dev`, `build`, `start` (Next.js); declares only `next`, `react` and `react-dom` |
| `packages/shared/package.json` | `dist/index.js` entry point with an `exports` map, `files: ["dist"]`, `build`, `prepack`, `prepare: pnpm run build` |
| `packages/database/package.json` | `dist/index.js` entry point and a `./prisma` subpath exposing `generated/client/index.js` through the `exports` map, `files: ["dist", "generated"]`, Prisma scripts (`generate`, `push`, `migrate`, `studio`, `format`, `prebuild`), `build` (clears `dist`, then `tsc -p tsconfig.build.json`), `prepack`, `prepare: pnpm run build`; declares `@prisma/client-runtime-utils` alongside the adapter, client and config packages |

## TypeScript configuration

`tsconfig.base.json` enables `strict`, `noUncheckedIndexedAccess`, `isolatedModules`,
and `noFallthroughCasesInSwitch`. Each package overrides module settings:

| Config | Module / resolution | Notable options |
| --- | --- | --- |
| `apps/server/tsconfig.json` | `nodenext` / `nodenext` | Emits to `dist`, decorators and decorator metadata enabled, `strictPropertyInitialization: false` for Nest injection |
| `apps/server/tsconfig.build.json` | inherits | `rootDir: src`, `include: ["src"]`, excludes specs and `dist` |
| `apps/discordBot/tsconfig.json` | `nodenext` / `nodenext` | Emits to `dist`, `rootDir: src`, incremental |
| `packages/shared/tsconfig.json` | `nodenext` / `nodenext` | Emits declarations to `dist`, incremental |
| `packages/database/tsconfig.json` | `nodenext` / `nodenext` | Declarations, `outDir: dist`, includes `src/` and `prisma.config.ts` (editor/CLI use) |
| `packages/database/tsconfig.build.json` | inherits | `rootDir: src`, `include: ["src/"]`, `incremental: false` so no stale build-info survives the `dist` clean; the `build` script uses it to emit a flat `dist/` |
| `apps/site/tsconfig.json` | `esnext` / `bundler` | `noEmit`, `jsx: react-jsx`, `@/*` path alias to `./src/*` |
| `tests/tsconfig.json` | `esnext` / `bundler` | `noEmit`, `jsx: react-jsx`, DOM lib, `allowImportingTsExtensions`, type aliases for test-only dependencies |

There are no path aliases in application code. The `@/*` alias exists only in the
site package. The aliases in `vitest.config.js` exist only for the root-level test
suite; see [Testing](./testing.md#resolution-aliases).

Do not add `"type": "module"` to `apps/discordBot/package.json`: the app runs as
CommonJS so that `loader.ts` can use `__dirname`. The root package is ESM.

## Linting and formatting

`eslint.config.mjs` applies JavaScript and TypeScript recommended rules, JSON and
CSS language plugins, and enforces Prettier as an ESLint error for TypeScript files
(`prettier/prettier`). It ignores dependency installs, build output, coverage, logs,
Next.js working directories, `packages/database/generated/client/` (the
custom-output Prisma client) and `.opencode/` (local tool artifacts).
`.prettierrc` holds the Prettier
options, and `.prettierignore` excludes generated files, lock-related paths,
`Dockerfile*`, YAML, SQL, and the entire `docs/` directory.

TypeScript uses the official side-by-side setup: `typescript` is aliased to
`@typescript/typescript6` (the API consumed by typescript-eslint), while
`@typescript/native` provides the TypeScript 7 `tsc` binary used by
`pnpm run typecheck`. Do not repoint `typescript` to version 7 until
typescript-eslint supports its API.

## Automation configuration

| File | Purpose |
| --- | --- |
| `.github/workflows/ci.yml` | On pushes to `main` and pull requests: install with `--frozen-lockfile`, then lint, typecheck, `pnpm -r build`, and test; 10-minute timeout, read-only permissions, concurrency cancellation |
| `.github/workflows/release.yml` | On pushes to `main`: `changesets/action@v1` opens a version pull request with `pnpm run version` when changesets exist; no publish script, so it never publishes or tags; uses the built-in `GITHUB_TOKEN`, no npm token |
| `.changeset/config.json` | Changesets versioning: `main` base branch, independent versions, private packages versioned and tagged, GitHub changelog generator |
| `.husky/pre-commit` | Runs `pnpm exec lint-staged` |
| `.husky/pre-push` | Runs `pnpm run typecheck` and `pnpm run test` |
| `lint-staged` in root `package.json` | ESLint + Prettier for JS/TS; Prettier for JSON/JSONC/CSS staged files |

## Container configuration

`docker-compose.yaml` interpolates the root `.env` into the `server`, `db`,
`migrate` and `discord-bot` services, mounts `./ssl` read-only into `nginx`, and
attaches all services to the `veyra-net` network. It publishes only ports `80` and
`443` of `nginx` on the host: port 80 redirects to HTTPS, and port 443 serves both
`/` (site) and `/api/` (API). The `server` service is not published directly;
nginx and its healthcheck target `3001`, while the application currently listens
on `3000`. `nginx/Dockerfile` copies
`nginx/nginx.conf` into the image. The application Dockerfiles are documented in
[Deployment and operations](./deployment.md).

## Related documents

- [Getting started](./getting-started.md)
- [Development workflow](./development.md)
- [Deployment and operations](./deployment.md)
- [Documentation index](./README.md)
