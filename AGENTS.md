# AGENTS.md

Veyra is an early-stage Discord-bot distribution platform. `README.md`/`ROADMAP.md` describe the target product, not shipped behavior; `veyra.json` is a spec plus JSON Schema (`schemas/bot-metadata.schema.json`), tested by Ajv but consumed by no application code.

## Commands

- Node 24 + pnpm 12.23.0 (pinned in `devEngines`, CI, Dockerfiles); use pnpm only. Keep `overrides`/`allowBuilds` in `pnpm-workspace.yaml` when touching the lockfile — they are security/native-build pins.
- `pnpm install` runs workspace `prepare`: builds `packages/shared/dist` and runs `prisma generate` + `tsc` for `packages/database`. The bot resolves `shared` through gitignored `dist`, so rebuild (`pnpm --filter shared build`) after deleting it.
- Quality gate in order: `pnpm run lint` → `pnpm run typecheck` → `pnpm run test`. CI (push to `main`, PRs, `--frozen-lockfile`) inserts `pnpm -r build` between typecheck and test; pre-push runs typecheck + test, pre-commit runs `lint-staged`. Single test: `pnpm exec vitest run <path>`. Also `test:watch`, `test:coverage`, `format`.
- Build all packages: `pnpm -r build` (topological). Bot: `pnpm --filter discord-bot dev` / `start` (`start` = `node dist/main.js`, needs a build first; package name `discord-bot`, folder `apps/discordBot`).
- Prisma CLI only via package scripts (`pnpm --filter database generate|push|migrate|studio|format`): config and schema resolve under `packages/database/`, not the repo root.
- `pnpm run typecheck` covers bot, api, shared, database, `tests/` and site. ESLint treats Prettier violations as errors for TS, but `.prettierignore` skips `docs/`, `*.yml`, `Dockerfile*`, compose and `*.sql`.

## Architecture and wiring

- Units: root `veyra`, `apps/discordBot` (`discord-bot`), `apps/server` (NestJS, package name `api`, private), `apps/site` (Next 16), `packages/shared`, `packages/database`. The API directory was renamed from `apps/api` to `apps/server` without changing the package name.
- Bot boot runs at import time in `src/main.ts`: env check → `new Loaders().LoadAll()` → `registerCommands()` → login; SIGINT/SIGTERM call `shutdown()`. `src/core/loader.ts` scans `src/commands`, `src/events`, `src/handlers/{buttons,menus,modals}` recursively; invalid modules are logged and skipped; imports use `?update=<timestamp>` cache busting. Handlers live on `dsClient`; `interactionCreate` forwards to `dispatchInteraction`.
- Tests live only in root `tests/` (mirroring apps/packages/schemas/nginx), never beside sources — that keeps them out of package builds and the bot loader. `vitest.config.js` aliases are test-process only: `shared` → TS source, workspace-only deps → the owning package's `node_modules`, `@/*` → `apps/site/src`.
- No path aliases in bot/shared code (`tsc` does not rewrite `paths`): import `logger` from `shared`, use relative specifiers; only the site uses `@/*`. Use `logger`, not `console`: rotating `logs/app-<date>.log` (warn+, 7-day retention), `debug` only when `NODE_ENV=development` at import time.
- `packages/database`: Prisma 7 + `@prisma/adapter-pg`, URL from `DATABASE_CONNECTION_STRING` via `prisma.config.ts` (no `url` in schema); the generator writes to `generated/client` and `src/client.ts` is the single relay used by every module. The lazy `prisma` proxy resolves on first property access and throws only then. No app imports it yet; bot and api only declare it.
- `typescript` aliases `@typescript/typescript6` for typescript-eslint; `@typescript/native` (TS 7) supplies `tsc`. Do not repoint to v7 until typescript-eslint supports it. `tsconfig.base.json` enables `strict` + `noUncheckedIndexedAccess`.

## Gotchas

- Bot `dotenv.config()` reads `.env` from the process cwd (`apps/discordBot` under the filter); `.env.local` is ignored. `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` are mandatory (exit 1); `NODE_ENV` defaults to `production`. Copy `.env.example` to root `.env` for compose and `apps/discordBot/.env` for local runs — the example still lists legacy auth vars (`NEXTAUTH_*`, `GITHUB_*`, `GOOGLE_*`, `DISCORD_CLIENT_SECRET`) that no code reads. Prisma reads the URL from the host env; no package-local `.env`.
- The site has no auth and reads no env var; `GET /api/health` is its only API (compose healthcheck). The API is private on port 3001 behind nginx `/api/`, and receives `DATABASE_CONNECTION_STRING` plus optional `OBSERVE_*`; the migrate job receives the DB URL. Compose needs root `.env` and an `ssl/` cert pair; port 80 only redirects to 443. The bot has no healthcheck (no HTTP server).
- Privileged intents `MessageContent` and `GuildMembers` are enabled in code; enable them in the Discord portal or login fails (logged, not thrown).
- Root `package.json` is ESM, the bot package is CommonJS (`__dirname` in the loader) — do not add `"type": "module"` to the bot.
- Dockerfiles install with `--ignore-scripts` and build explicitly; the API and bot images copy the whole `database` workspace so `pnpm deploy` can pack that injected dependency with its `prepack` build. Do not rely on install-time builds inside images. Compose service, container and nginx upstream are all named `server`; the npm package stays `api`.
- The Prisma schema now makes `User.passwordHash` nullable and adds `authEmailVerified` for Better Auth, but no SQL migration covers those changes yet; `.sql` migrations are out of scope for the comment pass.
- Current baseline: `pnpm run lint`, `pnpm run typecheck`, `pnpm -r build` and Vitest (39 files / 269 tests) all pass. `.opencode/` (local tool artifacts) and `packages/database/generated/client/` (custom-output Prisma generator) are excluded in `eslint.config.mjs`. `css/no-important` is disabled, so `!important` in `docs/brand-identity/tokens/tokens.css` is intentional.
- Catalog bots are never added by PR (submit through the website); open an issue before large core changes. Comments/docs in English; JSDoc on every exported function/class/type/enum/reusable helper, `///` on Prisma models; inline comments only for non-obvious logic; `.sql` migrations exempt (see `docs/development.md`).

## Versioning and Changesets

- Versions are independent for `veyra` (root), `api`, `discord-bot`, `site`, `shared`, `database`. Never hand-bump `version`: add a changeset (`pnpm changeset` or `.changeset/*.md`) and let `pnpm run version` generate versions, changelogs and the lockfile refresh. Root is a real Changesets unit and takes the highest bump in a release; private api/root still get versions, tags and changelogs.
- Bump from the diff: patch = fixes/internal refactors/no behavior change; minor = backwards-compatible features/routes/exports/additive Prisma; major = breaking changes, removed exports, required env changes or destructive schema changes. No changeset for docs-only, `tests/`-only or comments/formatting; use `pnpm exec changeset add --empty` if a check requires one. All changesets through 2026-11-29 (baseline plus the build-path fix) were consumed — do not recreate them.
- `pnpm run release` only creates local git tags; `pnpm run release:publish` publishes to npm. Never push, tag or publish without explicit approval; never hand-edit generated changelogs. OpenCode: follow `.opencode/skills/changesets-opencode/SKILL.md` (Claude/Codex equivalents in `.claude/`, `.agents/`); full guide `docs/versioning-and-releases.md`. Report resulting version changes in the final summary.
