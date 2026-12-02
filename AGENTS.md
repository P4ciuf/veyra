# AGENTS.md

Veyra is an early-stage Discord-bot distribution platform. `README.md`/`ROADMAP.md` describe the target product, not shipped code; `veyra.json` is a spec and JSON Schema (`schemas/bot-metadata.schema.json`) validated by Ajv in tests only — no application code consumes it.

## Commands

- Node 24 + pnpm 12.23.0 are pinned (`devEngines`, CI, Dockerfiles); use pnpm only. Keep `overrides`/`allowBuilds` in `pnpm-workspace.yaml` when touching the lockfile: they are security/native-build pins.
- `pnpm install` runs `prepare`: builds `packages/shared/dist` and generates the Prisma client plus `tsc` output for `packages/database`. The bot imports `shared` through that gitignored `dist`, so rebuild with `pnpm --filter shared build` after deleting it.
- Quality gate: `pnpm run lint` → `pnpm run typecheck` → `pnpm run test`. CI adds `pnpm -r build` before test; pre-push runs typecheck + test, pre-commit runs `lint-staged`. Single test: `pnpm exec vitest run <path>`; also `test:watch`, `test:coverage`, `format`.
- `pnpm -r build` is topological. Bot: `pnpm --filter discord-bot dev|start` (`start` = `node dist/main.js`, build first); site: `pnpm --filter site dev|build|start`. Package names differ from folders: `discord-bot` in `apps/discordBot`, `server` in `apps/server`.
- Prisma CLI only through package scripts (`pnpm --filter database generate|push|migrate|studio|format`): config and schema resolve under `packages/database/`, not the repo root.
- ESLint treats Prettier violations as errors for TS; `.prettierignore` skips `docs/`, `*.yml`, `Dockerfile*`, compose and `*.sql`. `pnpm run typecheck` covers bot, server, shared, database, `tests/` and site.

## Architecture and wiring

- Units: root `veyra`, `apps/discordBot` (`discord-bot`), `apps/server` (private NestJS, `server`), `apps/site` (Next 16, `site`), `packages/shared`, `packages/database`. The Nest directory was `apps/api` and its npm package was `api`; historical tags and the server changelog heading still say `api`.
- Bot boots at import time: env presence check → `new Loaders().LoadAll()` → `registerCommands()` → login; SIGINT/SIGTERM call `shutdown()`. `Loaders` scans `src/commands`, `src/events`, `src/handlers/{buttons,menus,modals}` recursively; invalid modules are logged and skipped; imports use `?update=<timestamp>` cache busting. Handlers live on `dsClient`; `interactionCreate` forwards to `dispatchInteraction`.
- Tests live only in root `tests/` (mirroring apps/packages/schemas/nginx), never beside sources — that keeps them out of package builds and the bot loader. `vitest.config.js` aliases are test-process only: `shared` → TS source, workspace-only deps → the owning package's `node_modules`, `@/*` → `apps/site/src`.
- No path aliases in bot/shared code (`tsc` does not rewrite `paths`): import `logger` from `shared`, use relative specifiers; only the site uses `@/*`. Use `logger`, not `console`: rotating `logs/app-<date>.log` (warn+, 7-day retention), `debug` only when `NODE_ENV=development` at import time.
- `packages/database`: Prisma 7 + `@prisma/adapter-pg`, URL from `DATABASE_CONNECTION_STRING` via `prisma.config.ts` (no `url` in schema); the generator writes `generated/client` and `src/client.ts` is the single relay. The `prisma` proxy initializes on first property access, never at import; no app imports the package yet, bot and server only declare it.
- `typescript` is aliased to `@typescript/typescript6` for typescript-eslint; `@typescript/native` (TS 7) supplies `tsc` — do not repoint to v7 until typescript-eslint supports it. `tsconfig.base.json` enables `strict` + `noUncheckedIndexedAccess`.

## Gotchas

- Bot `dotenv.config()` reads `.env` from the process cwd (`apps/discordBot` under the filter), never `.env.local`; `ENV` is an import-time snapshot. `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` are mandatory (exit 1); `NODE_ENV` defaults to `production`. Copy `.env.example` to root `.env` for Compose and `apps/discordBot/.env` for local runs. Prisma reads the URL from the host env; no package-local `.env`.
- The site has no auth and reads only `NEXT_PUBLIC_SITE_URL`, at build time, for SEO URLs; `GET /api/health` is its only API (Compose healthcheck). The API is private behind nginx `/api/`, receives `DATABASE_CONNECTION_STRING`, the Discord/GitHub/Google client values and optional `OBSERVE_*`, and listens on hardcoded `3000` (`validateEnvironment` ignores `PORT`) while nginx and the Compose healthcheck target `3001` — a known breakage. Compose needs root `.env` and an `ssl/` cert pair; port 80 only redirects to 443. The bot has no healthcheck (no HTTP server).
- Privileged intents `MessageContent` and `GuildMembers` are enabled in code; enable them in the Discord portal or login fails (logged, not thrown).
- Root `package.json` is ESM, the bot package is CommonJS (`__dirname` in the loader) — do not add `"type": "module"` to the bot.
- Dockerfiles install with `--ignore-scripts` and build explicitly; API/bot images copy the whole `database` workspace so `pnpm deploy` can pack that injected dependency with its `prepack` build. Compose service, container, nginx upstream and npm package are `server`, but `apps/server/Dockerfile` still filters on `api`, so that image build fails.
- The Prisma schema makes `User.passwordHash` nullable and adds `authEmailVerified` for Better Auth, but no SQL migration applies those changes.
- Current baseline: lint and `pnpm -r build` pass; typecheck fails on three `PORT` accesses in `tests/apps/server/environment.test.ts`; Vitest (62 files / 342 tests) has 11 failures in `server/environment`, `server/main` and `nginx-config`, all still asserting the removed `PORT` contract. `.opencode/` and `packages/database/generated/` are ESLint-ignored; `css/no-important` is disabled, so `!important` in `docs/brand-identity/tokens/tokens.css` is intentional.
- Catalog bots are never added by PR (submit through the website); open an issue before large core changes. Comments/docs in English; JSDoc on every exported function, class, type, enum and reusable helper, `///` on Prisma models; inline comments only for non-obvious logic; `.sql` migrations exempt (see `docs/development.md`).

## Versioning and releases

- Versions are independent for `veyra` (root), `server`, `discord-bot`, `site`, `shared`, `database`. Never hand-bump `version`: add a changeset and let `pnpm run version` generate versions, changelogs and the lockfile refresh. Root is a real unit taking the highest bump in a release; private server/root still get versions, tags and changelogs.
- Bump from the diff: patch = fixes/internal refactors/no behavior change; minor = backwards-compatible features/routes/exports/additive Prisma; major = breaking changes, removed exports, required env changes or destructive schema changes. No changeset for docs-only, `tests/`-only or comments/formatting; use `pnpm exec changeset add --empty` if a check requires one.
- `pnpm run release` only creates local git tags; `pnpm run release:publish` publishes to npm. Never push, tag or publish without explicit approval; never hand-edit generated changelogs. OpenCode changesets skill: `.opencode/skills/changesets-opencode/SKILL.md` (Claude/Codex equivalents in `.claude/`, `.agents/`); full guide: `docs/versioning-and-releases.md`.
