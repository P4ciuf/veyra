# Changelog

## 2.0.1

### Patch Changes

- [`265b55e`](https://github.com/P4ciuf/veyra/commit/265b55e82eddca5f20f4f9cf096c59ca4671e59b) Thanks [@P4ciuf](https://github.com/P4ciuf)! - Align the nginx upstream and the Compose server healthcheck with the application's fixed listen port 3000, so the private API behind `/api/` and its container health probe reach the NestJS server.

- [`c71e3e3`](https://github.com/P4ciuf/veyra/commit/c71e3e3dd652b4a639088f8f11972aaf7efe7721) Thanks [@P4ciuf](https://github.com/P4ciuf)! - Replace the obsolete `--filter api` selectors in `apps/server/Dockerfile` with `--filter server`, so the NestJS image installs, builds and deploys after the package rename from `api` to `server`.

## 2.0.0

### Major Changes

- Rework the server environment contract: remove `PORT` from `ApiConfig` and hardcode the listen port to 3000 in `main.ts`, require the Discord, GitHub and Google OAuth credentials in Compose, rename the workspace package from `api` to `server`, and make nginx depend on the healthy `server` container instead of `site`. Deployments that set `PORT` or rely on the old package name must be updated.

### Minor Changes

- Build the public website: shared navbar and footer, home, features, support and legal pages, plus a Docs category with user-facing guides. Reviews are shown as explicitly labelled placeholder data until real review data exists.
- Finalize the public site: add Submit Bot and a clearly marked disabled Dashboard action to the shared navbar, explain both support channels, remove the pricing route, restyle the documented distribution steps, and add per-page SEO metadata, robots, sitemap and security headers.

## 1.0.1

### Patch Changes

- Repair the build configuration after the API directory rename: the root `typecheck` script and the API Dockerfile now use `apps/server`, Compose and nginx consistently use the `server` service name, and the bot Dockerfile copies the `database` workspace so `pnpm deploy` can pack it with its prepack build. ESLint now ignores the generated Prisma client and local `.opencode/` artifacts.

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- 2026-12-01 — Completed a repository-wide documentation and comment pass with no
  application code, formatting or test changes. Corrected stale JSDoc in the API
  environment validator and bootstrap (the validator no longer reads `PORT`), the
  bot loader/client/event comments, the shared logger formatters and the site page
  metadata comments. Aligned the README, guides and internal API notes with the
  current code: the npm package is `server`, the API listens on the literal port
  `3000` while nginx and the Compose healthcheck still target `3001`, and the
  website serves public pages rather than a placeholder. Recorded the current
  quality-gate result (`lint` and `pnpm -r build` pass; `typecheck` has three `PORT`
  errors in a test file; 11 Vitest cases in three files fail) instead of claiming
  a green baseline.
- 2026-11-29 — Completed a repository-wide documentation and comment pass. Added
  the missing file-level JSDoc to the `repository/` and `types/` barrels in
  `packages/database`; that pass changed no application code, formatting or tests.
  Every guide, policy, skill and API note was re-checked against the code and
  aligned with the NestJS service now living in `apps/server` (package name `api`).
- 2026-11-29 — Documented the custom-output Prisma client, its
  `packages/database/src/client.ts` relay and the `./prisma` package export, plus
  the Better Auth schema changes (`User.passwordHash` nullable and
  `User.authEmailVerified`). Corrected the test inventory to 39 files / 269 tests
  and the `database` package `files` whitelist.

### Removed

- 2026-12-01 — Removed outdated claims that `PORT` is validated and returned as
  a normalized string, that `main.ts` reads it from `ConfigService`, that the
  package is named `api`, that the site shows only a placeholder page, and that
  all quality checks pass. They were inaccurate for the current code; historical
  entries remain as records of their time.
- 2026-11-29 — Removed documentation references to the deleted `apps/api`
  directory, its test folder and its Dockerfile path. Historical release entries
  are kept as records of the code at the time they describe.

### Fixed

- 2026-12-02 — Replaced the obsolete `--filter api` selectors in
  `apps/server/Dockerfile` with `--filter server`, so the image installs, builds
  and deploys the renamed workspace package. The regression test now pins every
  selector.
- 2026-12-02 — Aligned the nginx upstream and the Compose `server` healthcheck
  with the fixed listen port `3000`, so `/api/` and the container probe reach the
  NestJS app. Added a tracked static-image type reference for the site so typecheck
  passes in a fresh CI checkout where generated `next-env.d.ts` is absent.
- 2026-12-02 — Reconciled the server and Compose tests with the `PORT`-free
  contract: `validateEnvironment` ignores `PORT` and aggregates the remaining
  invalid-variable errors, `main.ts` binds the literal port `3000` with the
  configured host, and Compose passes no `PORT` override. Added one regression
  case for the ignored variable. `lint`, `typecheck`, `pnpm run test` (62 files /
  337 tests) and `pnpm -r build` now pass; the guides were updated to match.
- 2026-11-29 — Repaired the build configuration after the API directory rename:
  the root `typecheck` script and the API Dockerfile now use `apps/server`, and
  Compose, the container name and the nginx upstream consistently use `server`
  (`veyra-server`, `veyra_server:3001`). The npm package stays `api`. Three
  regression assertions were added to `tests/nginx/nginx-config.test.ts`.
- 2026-11-29 — The bot Dockerfile now copies the whole `packages/database`
  workspace, so `pnpm deploy` can pack the injected dependency with its
  `prepack` build. ESLint ignores `packages/database/generated/client/` and the
  local `.opencode/` artifacts. `lint`, `typecheck`, `pnpm -r build` and all 269
  tests now pass; documentation was updated accordingly.

## [v1.0.0] - 2026-11-28

First release-numbered milestone after `v0.3.0`, tagged from the release commit
on `main`.
It covers the nine commits after the `v0.3.0` release commit (`cef5e94`):
`811cb98`, `8c46104`, `77524bb`, `964b116`, `10647a5`, `5e375f5`, `3e4f18b`,
`859edd2` and `be72c5a`. The bump is major because the site's public HTTP API
lost every endpoint except `GET /api/health` and the seventh Prisma migration is
destructive. `README.md` and `ROADMAP.md` still describe the target product
rather than shipped behavior.

### Added

- 2026-11-28 — Moved `database` and `shared` into `packages/database` and
  `packages/shared`, keeping the `apps/*` and `packages/*` workspace layout and
  adding a migrate-only Dockerfile for the database.
- 2026-11-28 — NestJS API service in `apps/api`: validated `@nestjs/config`
  configuration, explicit `HOST`/`PORT` binding, optional Observe telemetry, a
  root liveness route, a multi-stage Dockerfile and a Compose service reachable
  through nginx at `/api/`; `tests/apps/api/` covers the new code.
- 2026-11-28 — Typed database layer in `packages/database`: repositories for the
  Prisma models, matching input/filter types and the Argon2id hash helper moved
  out of `apps/site`.
- 2026-11-28 — Seventh migration
  `20261128120000_add_repository_url_and_update_user_relations`: adds
  `BotVersion.repositoryUrl` and drops `Bot.filePath`/`Bot.version`,
  `BotVersion.filePath`/`changelog` and the warned-user foreign key on `Warn`.
  The migration is destructive; catalog-bot types were aligned with the new
  release shape in `be72c5a` (see Fixed).
- 2026-11-28 — Adopted Changesets for versioning: `.changeset/config.json`, the
  release workflow, agent release skills and per-package `CHANGELOG.md` files.
  Versions are independent per workspace unit; the root follows the highest bump
  in a release.

### Changed

- 2026-11-28 — nginx now serves HTTPS on port 443 with the read-only-mounted
  `ssl/` pair and redirects port 80 to it; the API is published only through
  the `/api/` upstream on container port 3001. No site route contract changed.
- 2026-11-28 — In `3e4f18b`, completed a documentation and comment pass:
  corrected stale JSDoc/`///` claims about removed schema fields and the retired
  NextAuth flow, added missing JSDoc to repositories, types, Prisma fields and
  the Observe module, and aligned the root/docs guides, API notes, roadmap,
  security and contribution policies with the current workspace layout and
  commands. That commit changed no application code, formatting or tests.
- 2026-11-28 — `site` 0.3.0 → 1.0.0 (major: all API endpoints except health were
  removed, a breaking change). The health route, its `{ "ok": true }` / 200 contract
  and its test are unchanged; documentation now describes it as the only API.
- 2026-11-28 — `discord-bot` 0.2.0 → 0.2.1: loader and event comments were
  refreshed, a redundant signal comment was removed and the image now installs
  with Corepack and builds the workspace packages explicitly. No command, event
  or interaction contract changed.
- 2026-11-28 — Release preparation set the workspace versions to `veyra` 1.0.0,
  `api` 0.1.0, `discord-bot` 0.2.1, `site` 1.0.0, `shared` 0.1.1 and
  `database` 1.0.0, each with a generated changelog section.

### Removed

- 2026-11-28 — Removed every API except `GET /api/health`: the NextAuth catch-all,
  `POST /api/auth/register` and `GET`/`DELETE /api/account/providers` routes, their
  UI pages/forms, API-only services and tests, the `next-auth` and
  `@auth/prisma-adapter` dependencies and all OAuth/NextAuth environment variables.
  The `database`, `shared`, `lucide-react` and `react-icons` declarations were also
  dropped from `apps/site` because nothing in it imports them anymore.

### Fixed

- 2026-11-28 — Aligned catalog-bot input types with the generated Prisma client
  after migration `20261128120000`: bots no longer carry release fields and
  `BotVersion` uses `repositoryUrl` instead of `filePath`/`changelog`
  (`be72c5a`, tracked by a pending `database` patch changeset).

## [v0.3.0]

### Added

- 2026-11-27 — Data model: `BotVersion` gives bots independent, immutable release
  history while `Bot.version` stays as a compatibility mirror; `Distribution`
  records generated packages per user with a 72-hour expiry and no persisted
  environment values or signed URLs. Added the additive migration
  `20261127130000_add_distributions_and_bot_versions` and contract tests.
- 2026-11-27 — Discord bot: `dispatchInteraction` routes commands, buttons, select
  menus and modals (including predicate `customId` values), the
  `interactionCreate` event module subscribes it, and `registerCommands` publishes
  the loaded slash commands through Discord's REST API before login.
- 2026-11-27 — Site account flows: `/signout` page with a `signOut()` button, and
  `/account` page with linked-provider review/unlink through the authenticated
  `GET`/`DELETE /api/account/providers` endpoints, guarded against removing the
  last sign-in method.

### Changed

- 2026-11-27 — CI now pins pnpm 12.23.0, matching `devEngines` and both Dockerfiles.
- 2026-11-27 — Package versions: `database` 0.2.0 → 0.3.0, `discord-bot` 0.1.0 →
  0.2.0 and `site` 0.2.0 → 0.3.0 (new backwards-compatible models, modules and routes).
- 2026-11-27 — `ROADMAP.md`, `README.md` and `docs/` now describe the implemented
  data model, bot dispatcher, account settings and CI pin; deployment to Discord
  and live OAuth verification remain explicitly blocked.

## [v0.2.0]

### Added

- 2026-11-27 — Made `docs/api_documentation.md` the canonical API reference: it
  now covers `/api/health` in addition to `POST /api/auth/register` and the
  NextAuth catch-all routes, with internal flow, validation limits, error mapping,
  session policy, account-linking rationale and curl examples. No Swagger/OpenAPI
  file exists in the repository, so none was created or duplicated.
- 2026-11-27 — Recorded the current working-tree feature set in the changelog:
  Argon2id password hashing, email/password and GitHub/Google/Discord sign-in,
  four Prisma migrations including the NextAuth adapter models, and the lazy
  `prisma` singleton exported by the `database` barrel.

### Changed

- 2026-11-27 — Re-audited every source, test, configuration and documentation
  file against the code. Added the one missing JSDoc block (`PROVIDER_ICONS` in
  `signInForm.tsx`) and corrected four stale comments that still described the
  Prisma client as eager and the Suspense boundary as client-side. No code was
  modified.
- 2026-11-27 — Corrected the pnpm pin from 12.18.0 to 12.23.0 in `README.md`,
  `docs/getting-started.md`, `docs/development.md` and `AGENTS.md` to match the
  root `devEngines` field and both Dockerfiles. `.github/workflows/ci.yml` still
  pins 12.18.0; changing CI was considered out of scope for this update and is
  recorded in `docs/configuration.md`.
- 2026-11-27 — Corrected the database status across `README.md`,
  `docs/architecture.md`, `SECURITY.md` and `AGENTS.md`: the site imports the
  barrel for registration and auth, while the bot declares the dependency without
  importing it. The barrel exports the lazy `prisma` proxy, which reads the
  connection string on first use rather than at import time.
- 2026-11-27 — Corrected `docs/data-model.md` to state that four migrations are
  present, that `User.password` became `passwordHash`, and that registration also
  writes the `User` table.
- 2026-11-27 — Removed the "Hello World" landing-page description from
  `docs/architecture.md` and `docs/getting-started.md`; the page is a placeholder
  with a Sign In button. Clarified that the brand-identity and bot-standard
  documents are target-state specifications where they describe surfaces not yet
  implemented.
- 2026-11-27 — Clarified in `docs/api_documentation.md` and `ROADMAP.md` that
  NextAuth clears the JWT session via `/api/auth/signout`, but the configured
  `/signout` page has no App Router file yet.
- 2026-11-24 — Audited every source, test, configuration and documentation file
  against the code. All exported functions, classes, interfaces, types and enums
  already carried precise JSDoc and non-obvious logic already had inline comments,
  so no source file required a change and no code was modified.
- 2026-11-24 — Corrected the repository-history note below: the history contains
  thirteen commits (`08f676e` through `7a62ddc`), and only the initial commit added
  `LICENSE`.
- 2026-11-24 — Corrected `SECURITY.md`, which claimed `CHANGELOG.md` contained
  only an `[Unreleased]` section; the release work was recorded under `[v0.1.0]`.
- 2026-11-24 — Extended `docs/data-model.md` with the optional `email` and
  `passwordHash` fields on `User` (the column had previously been named `password`)
  and the follow-up migrations present in `database/prisma/migrations/`.

### Removed

- 2026-11-27 — Removed the claim that the site is a plain scaffold and that no
  application imports `database`; both were contradicted by the auth routes and
  services in `apps/site`.
- 2026-11-24 — Removed the documentation references to
  `docs/bot-standard/timeless-discord-bot-main.zip`, which is deleted in the
  working tree. The reason for deleting the archive is not recorded in the
  repository; the remaining bot-standard templates still document the required
  repository files.

## [v0.1.0]

The `v0.1.0` tag points to `28fce8f`, after the commits listed here. This section
records the work committed on `main`, from the initial `LICENSE` commit
(`08f676e`) through the documentation cleanup at `7a62ddc` (13 commits); no
per-entry dates are available. Later work is recorded in the sections above.

### Added

- Repository foundation: Apache-2.0 `LICENSE` (the only file in commit `08f676e`), the project `README.md` and the ten-phase `ROADMAP.md`, the contribution and community policies (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `AGENTS.md`), and a pnpm 12.18.0 / Node.js 24 monorepo with the `apps/site`, `apps/discordBot`, `shared` and `database` workspaces, a `pnpm-lock.yaml` lockfile, a `catalog/` placeholder and root scripts for linting, type-checking, testing, formatting and Docker operations.
- Development tooling: strict TypeScript base options in `tsconfig.base.json` with per-package configs, an ESLint 10 flat configuration covering TypeScript, JSON and CSS with Prettier violations reported as errors, Prettier configuration and ignore rules, and a Vitest 5 configuration that aliases workspace dependencies, React and mocked modules so tests resolve from the root `tests/` directory.
- Discord bot skeleton (`apps/discordBot`): mandatory `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` validation with `NODE_ENV` defaulting to `production`, a discord.js v14 client with the Guilds, MessageContent, GuildMembers, GuildMessages and DirectMessages intents, typed interaction contracts, and a recursive loader for commands, events, buttons, select menus and modals that validates module shapes and cache-busts dynamic imports. Handlers are kept in collections on the shared client, with graceful SIGINT/SIGTERM shutdown; no `interactionCreate` dispatcher or slash-command REST registration exists yet.
- Website scaffold (`apps/site`): a Next.js 16, React 19 and Tailwind CSS 4 application using Turbopack with `cacheComponents` and `partialPrefetching`, Geist fonts and Veyra metadata in the root layout, a placeholder landing page at `/`, and a dependency-free `/api/health` endpoint returning `{ "ok": true }` for the Compose healthcheck. The account screens and `/api/auth/*` routes were added later and then removed; see `[Unreleased]`.
- Shared package (`shared`): a winston-backed `logger` facade with a colourised console transport, a daily rotating `logs/app-<date>.log` file for warn/error records with seven-day retention, and debug output enabled only when `NODE_ENV=development` at import time.
- Database package (`database`): a Prisma 7 data layer with `@prisma/adapter-pg`, a `DATABASE_CONNECTION_STRING` guard and PostgreSQL client singleton, a barrel re-exporting the generated client and `PrismaPg` (the lazy `prisma` singleton came later), models for users, bots and categories, bot-add and developer-authorization requests, tickets and ticket messages, reviews, warnings and private test categories/channels with their enums, and an initial migration. Both applications declare the package as a dependency; the auth routes that later imported it were removed on 2026-11-28, so no application imports it today.
- Bot submission standard: the Veyra Bot Metadata Specification 1.0 (`docs/specifications/bot-metadata.md`), the matching `veyra.json` JSON Schema (Draft 2020-12) in `schemas/`, the Veyra Bot Standard (VBS 1.0.0) with templates for `global_settings.json`, `.env.example`, `Dockerfile`, README and license, and `docs/ADDING_BOTS.md`.
- Documentation: a `docs/` index and guides for getting started, architecture, modules and API reference, the data model, configuration, development workflow, testing and deployment, plus a brand-identity and design-system section covering logo usage, tokens, components, layouts and accessibility.
- Test suite (`tests/`): 17 root-level Vitest files at that point (39 in the current working tree, including `tests/apps/server/` and `tests/nginx/`) covering bot configuration, loader, client, shutdown and boot, site health route, layout, page and Next configuration, database environment, client setup, barrel exports and Prisma configuration, the shared logger and exports, and Ajv validation of the `veyra.json` schema, with loader fixtures and shared resolution aliases.
- CI and Git automation: a GitHub Actions workflow triggered by pushes to `main` and pull requests that installs with `--frozen-lockfile` and runs lint, typecheck, `pnpm -r build` and tests, plus Husky `pre-commit` (lint-staged) and `pre-push` (typecheck and test) hooks.
- Deployment configuration: multi-stage Docker images for the site and bot, an nginx image, a Compose stack with PostgreSQL 18, `migrate`, `api`, site, nginx and bot services with healthchecks and required environment variables, an HTTP reverse proxy with WebSocket upgrade handling, an HTTP-to-HTTPS redirect on port 80, an active TLS listener on 443, and documentation for the gitignored TLS certificate pair.

### Security

- Dependency overrides in `pnpm-workspace.yaml` pin `effect` to 3.22.1 and `minimatch` to 11.0.1 to avoid releases affected by GHSA-7589-6fvf-x4pw and GHSA-g3hv-75wg-m249; the repository states both overrides were verified with lint, typecheck, tests and a full build.
- `.gitignore` excludes `.env`, `.env.local`, `.env.*.local` and TLS key/certificate files, while `.dockerignore` excludes environment files from container build contexts; `.env.example` documents variable names using placeholder values only.
