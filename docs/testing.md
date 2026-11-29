# Testing

This document describes the test suite, how to run it, and the conventions it uses.
The suite is a root-level Vitest project under `tests/`; it is deliberately outside
the workspace packages so it is neither compiled by them nor discovered by the bot's
dynamic loader.

## Commands

| Command | Effect |
| --- | --- |
| `pnpm run test` | Runs the whole suite once (`vitest run`) |
| `pnpm exec vitest run <path>` | Runs a single file, for example `pnpm exec vitest run tests/apps/discordBot/core/loader.test.ts` |
| `pnpm run test:watch` | Runs Vitest in watch mode |
| `pnpm run test:coverage` | Runs the suite once with the V8 coverage provider |

The suite contains 39 test files and 269 tests, all passing. See the coverage caveats
below before interpreting per-file numbers.

## Test inventory

| File | What it verifies |
| --- | --- |
| `tests/apps/discordBot/main.test.ts` | Boot sequence: missing credentials call `exit(1)` and shutdown, `LoadAll` runs before login, a rejected login is only logged, SIGINT/SIGTERM handlers, and `exitCode = 1` on SIGTERM (5 tests) |
| `tests/apps/discordBot/config/env.test.ts` | Mapping of `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, and `NODE_ENV`; `production` fallback; `undefined` fields (3 tests) |
| `tests/apps/discordBot/core/loader.test.ts` | All loader branches: default/named/`default.default` unwrapping, validation of each interaction kind, cache-busting imports, counts, and missing directories (29 tests) |
| `tests/apps/discordBot/core/client.test.ts` | `dsClient` is a Discord.js client with five gateway intents and four empty collections (3 tests) |
| `tests/apps/discordBot/core/dispatcher.test.ts` | Command/button/menu/modal dispatch, predicate `customId` matching and no-op paths (10 tests) |
| `tests/apps/discordBot/core/registerCommands.test.ts` | REST registration payload, logging and failure handling (4 tests) |
| `tests/apps/discordBot/events/interactionCreate.test.ts` | The bridge event forwards interactions to the dispatcher (4 tests) |
| `tests/apps/discordBot/core/shutdown.test.ts` | A successful destroy logs success; a destroy failure is logged without throwing (2 tests) |
| `tests/shared/logger.test.ts` | Log directory creation, ANSI colours, timestamp format, JSON metadata, `debug` gating by `NODE_ENV`, and the rotating `app-<date>.log` file (7 tests) |
| `tests/shared/index.test.ts` | Barrel exports the logger singleton with four level methods (2 tests) |
| `tests/database/env.test.ts` | `ENV.databaseUrl` from `DATABASE_CONNECTION_STRING`, missing value, and import-time snapshot (3 tests) |
| `tests/database/setup.test.ts` | Lazy client: no work at import, guard on first use (including empty strings), adapter/client construction, live-env precedence, method binding and `then` handling (7 tests) |
| `tests/database/hash.test.ts` | Fixed Argon2id parameters for `createHash`, argument order for `verifyHash`, and error propagation (5 tests) |
| `tests/database/bots-repository.test.ts` | Catalog-bot writes, relation connects, included reads, `getOrThrow`, list filters and deletes, with the lazy client mocked (15 tests) |
| `tests/database/authorized-developer-repository.test.ts` | Authorization-request connects, safe user selection, `getOrThrow`, filters and staff updates (7 tests) |
| `tests/database/auth-repository.test.ts` | Account/session/verification-token writes, compound keys, safe selects excluding credentials and tokens, list reads and deletes (13 tests) |
| `tests/database/index.test.ts` | Barrel re-exports `Prisma`, `PrismaClient`, `PrismaPg`, the `prisma` singleton, the hash helpers and the repositories by identity (7 tests) |
| `tests/database/client.test.ts` | `src/client.ts` forwards generated namespaces, constructors and enums by identity and never loads the `@prisma/client` facade (3 tests) |
| `tests/database/package-entry.test.ts` | Publishable-package contract: `database` builds with `tsconfig.build.json` into a flat `dist`, declared entry points (including `./prisma`) match, and neither `prepare` script reinstalls recursively (5 tests) |
| `tests/database/prisma-config.test.ts` | Schema/migration paths and datasource URL resolution from `process.env` (3 tests) |
| `tests/database/distribution-model.test.ts` | Prisma `Distribution` model contract and expiry fields (6 tests) |
| `tests/schemas/bot-metadata-schema.test.ts` | Ajv Draft 2020-12 validation: valid example, category enum, SemVer, HTTPS URL, `additionalProperties`, default restrictions, and variable naming (10 tests) |
| `tests/apps/server/app-service.test.ts` | `AppService.getHello()` returns the liveness greeting; Nest decorators are mocked (1 test) |
| `tests/apps/server/app-controller.test.ts` | `AppController.getHello()` delegates to the service without transforming the payload (2 tests) |
| `tests/apps/server/app-module.test.ts` | Root module wires the controller/provider, global config validation and the Observe factory reading `ConfigService` (6 tests) |
| `tests/apps/server/main.test.ts` | Bootstrap passes the module and instrument, binds the configured host/port and propagates create/listen failures (3 tests) |
| `tests/apps/server/environment.test.ts` | Defaults, normalization of `NODE_ENV`/`HOST`/`PORT`/Observe values, blank optional credentials, invalid-value errors and port bounds for `validateEnvironment` (14 tests) |
| `tests/database/distribution-repository.test.ts` | 72-hour expiry, relation connects, `getOrThrow` overloads and deletes (6 tests) |
| `tests/database/user-repository.test.ts` | Password hashing on create/update, safe reads, password-change rules and email reset (11 tests) |
| `tests/database/ticket-repository.test.ts` | Ticket/message writes, included reads, parent-ticket filter and error propagation (9 tests) |
| `tests/database/reviews-repository.test.ts` | Review reads include the author; writes and deletes pin their locators (6 tests) |
| `tests/database/private-test-repository.test.ts` | Category/channel connects, included reads, list filter and deletes (9 tests) |
| `tests/database/warn-repository.test.ts` | Warning create, `findFirst`/`findFirstOrThrow` and numeric-key delete (4 tests) |
| `tests/database/repository-index.test.ts` | Repository barrel forwards every module's helpers by identity (25 tests) |
| `tests/apps/site/layout.test.tsx` | `RootLayout` renders children in the document shell, font classes, metadata, and Geist font loaders (5 tests, jsdom) |
| `tests/apps/site/page.test.tsx` | Home page renders the project name and no interactive controls (1 test, jsdom) |
| `tests/apps/site/next-config.test.ts` | `cacheComponents` and `partialPrefetching` flags plus the Turbopack CSS rule (2 tests) |
| `tests/apps/site/api/health.test.ts` | `GET /api/health` returns a 200 JSON response `{ ok: true }` (1 test) |
| `tests/nginx/nginx-config.test.ts` | HTTPS listener, HTTP-to-HTTPS redirect, `/api/` prefix stripping and headers, the Compose `server` publication contract, and the `typecheck`/Dockerfile source paths (11 tests) |

The account/registration API suites and the form/component suites that called them
were deleted with those endpoints; the hash-helper suite moved from `tests/apps/site/`
to `tests/database/` because the helper now lives in the `database` package.

`tests/apps/discordBot/core/fixtures/` contains the modules imported by the loader
tests: valid and invalid commands (including a nested directory), buttons, events,
menus, and modals, plus dynamic/anonymous variants and a `scanner/only.ts` file with
a non-module `README.txt` next to it. Fixtures are committed test data, not
application modules.

## Test conventions

- External boundaries are mocked: `dotenv`, `discord.js`, the Prisma packages,
  `argon2`, `next/font/google`, and the collaborators of `main.ts` (loader, client,
  `ENV`, shutdown, and the shared logger). Application logic is exercised directly.
- `main.ts` runs its boot sequence at import time, so `main.test.ts` calls
  `vi.resetModules()` and re-imports it for each case. `process.exit` is a no-op by
  default and is replaced with a throwing implementation in the missing-credentials
  test. The relative mocked specifiers use the `.js` extension, which Vite maps back
  to the `.ts` sources.
- Loader fixtures are imported through `file://` URLs with a `?update=<timestamp>`
  query so each test gets a fresh module instance. The TypeScript in these fixtures
  and in the sources is transformed by Vitest/Vite, not by Node's native loader.
- Component tests use `@testing-library/react` with jsdom. The layout test emits a
  React warning about rendering `<html>` inside a container div; the assertions still
  pass and the warning is pre-existing.
- The shared-logger tests write to a temporary directory under `/tmp/opencode` and
  temporarily change the working directory inside the Vitest worker, so they do not
  touch the repository's `logs/` directory.

## Resolution aliases

`vitest.config.js` adds aliases that exist only for the test process:

| Alias | Target | Reason |
| --- | --- | --- |
| `shared` | `packages/shared/src/index.ts` | Tests run without building the gitignored `shared/dist` |
| `discord.js`, `dotenv` | The bot package's `node_modules` links | These are workspace-package dependencies, not root dependencies |
| `@prisma/client`, `@prisma/adapter-pg`, `@prisma/config` | The database package's `node_modules` links | Mocks must bind to the same module ids the sources import; tests never need a generated client |
| `react`, `react-dom` (and subpaths) | The site package's copies | Keeps a single React instance for `@testing-library/react` |
| `next/font/google` | Its Next.js build stub | Allows the layout test to mock the specifier |
| `argon2` | The database package's copy | The hash suite mocks the native binding at the module id the source imports |
| `@/*` | `apps/site/src/*` | Mirrors the site tsconfig alias |
| `@nestjs/*` | The server package's `node_modules` links | Nest packages are dependencies of `apps/server` (package `api`), not of the root |

The `@vitejs/plugin-react` plugin enables the automatic JSX runtime for `.tsx`
sources, and `test.exclude` uses `**/node_modules/**` so nested installs cannot leak
dependency test files into the suite. The removed API suites no longer need aliases
for `next-auth`, `next/link`, `next/navigation` or `@auth/prisma-adapter`.

## TypeScript checking of tests

`tests/tsconfig.json` uses `esnext`/`bundler` resolution to match `apps/site`, plus
the DOM library, `allowImportingTsExtensions`, React type aliases and the site's
`@/*` path alias, so the remaining site component tests typecheck. It also enables
`experimentalDecorators`/`emitDecoratorMetadata` and maps `@nestjs/*` to the API
package, because the API tests import decorated Nest sources. It supports both
ESLint's type-aware `projectService` and the `tests/` leg of `pnpm run typecheck`,
which covers the bot, `apps/server`, `packages/shared`, `packages/database`,
`tests/` and `apps/site`.

## Coverage caveats

With `pnpm run test:coverage`, some files appear with `0%` even though their behavior
is exercised:

- `packages/shared/src/index.ts` and `packages/database/src/index.ts` contain only
  re-export statements; `shared` is additionally reached through an alias with
  mocked dependencies, so no executable statements are attributed to either file.
- Fixture modules imported natively through `file://` URLs show low or zero coverage
  rows that do not reflect the loader tests' branch coverage.
- `apps/site/src/app/globals.css` is reported at `0%` because it is a stylesheet,
  not executable code.

The meaningful coverage numbers are those for `apps/discordBot/src`,
`packages/shared/src/utils/logger.ts`, `packages/database/src`, and the site
TypeScript modules.

## Related documents

- [Development workflow](./development.md#tests)
- [Configuration](./configuration.md#automation-configuration)
- [Documentation index](./README.md)
