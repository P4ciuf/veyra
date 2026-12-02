# Getting started

This page takes a fresh checkout from installation to a running bot and website. It
focuses on commands that exist in the repository today. For the full workflow, see
[Development workflow](./development.md); for configuration details, see
[Configuration](./configuration.md).

## Prerequisites

- Node.js 24 or newer (CI and the four Node-based Dockerfiles use Node 24).
- pnpm 12.23.0, pinned in the root `package.json` `devEngines` field. Use pnpm only.
- Git, needed by Husky to install the repository hooks.
- A Discord application with a bot token for running the official bot. The
  privileged `MessageContent` and `GuildMembers` intents must be enabled in the
  Discord developer portal, or login fails.

## Install

```sh
git clone https://github.com/P4ciuf/veyra.git
cd veyra
pnpm install
```

`pnpm install` runs the workspace `prepare` scripts: Husky installs the Git hooks,
`packages/shared` compiles to its gitignored `dist`, and `packages/database` runs
`prisma generate` followed by `tsc`. The bot resolves `shared` through that `dist`
directory, so keep it present. If you delete it, rebuild with
`pnpm --filter shared build` or `pnpm -r build`.

## Configure credentials

The bot reads `.env` from its working directory. Create `apps/discordBot/.env` with
the variable names from the root [`.env.example`](../.env.example):

```dotenv
DISCORD_TOKEN=<DISCORD_BOT_TOKEN>
DISCORD_CLIENT_ID=<DISCORD_APPLICATION_ID>
NODE_ENV=
```

`DISCORD_TOKEN` and `DISCORD_CLIENT_ID` are mandatory: the process logs an error and
exits with status 1 if either is missing. Leave `NODE_ENV` empty to use `production`;
set it to `development` for debug logs. Never commit real credentials.

For the Docker Compose stack, copy `.env.example` to a root `.env` instead and fill
in the database and Discord variables; Compose needs that file even when only some
services are used. See [Deployment and operations](./deployment.md#compose-stack).

## Build

```sh
pnpm -r build
```

This builds `shared`, `database`, `server`, the bot, and the site in dependency order.
The bot builds with `tsc`, `server` with `nest build`, and the site with `next build`.
`database` builds with `tsconfig.build.json`, which emits a flat `dist/` matching its
declared entry points, and clears stale output first. A fresh `pnpm install` builds
only `shared` and `database` through their `prepare` scripts; build `server`, the bot
and the site with `pnpm -r build` before starting them.

## Run

| Goal | Command |
| --- | --- |
| Bot in watch mode from source | `pnpm --filter discord-bot dev` |
| Compiled bot (requires a build) | `pnpm --filter discord-bot start` |
| Website in development mode | `pnpm --filter site dev` |
| Production website (requires a build) | `pnpm --filter site start` |
| API in development mode | `pnpm --filter server start:dev` |
| Production API (requires a build) | `pnpm --filter server start:prod` |

The package name is `discord-bot` but the folder is `apps/discordBot`. The bot's
`start` script runs `node dist/main.js`. On startup it logs in, auto-loads any
interaction modules found under `src/commands`, `src/events`, and
`src/handlers/{buttons,menus,modals}`, and logs a `Total loaded` summary. Only
`src/commands` and `src/handlers/{buttons,menus,modals}` are absent in a fresh
clone; `src/events` already contains `interactionCreate.ts`, so only the four
missing paths produce a warning; see [Modules and API reference](./modules.md).

The API serves `GET /` on port `3000` (fixed in `main.ts`) and is proxied publicly
through nginx at `/api/`; see [Internal API notes](./api_documentation.md). nginx
and the Compose healthcheck still target `3001`, so the stack needs that mismatch
resolved before the Compose deployment is healthy.

The website serves public home, features, support, legal and docs pages at their
respective routes, plus a JSON health response at `/api/health`, which is its only
API. The catalog, account and distribution features described in the root README
are not implemented yet.

## Check the installation

```sh
pnpm run lint
pnpm run typecheck
pnpm run test
```

`typecheck` covers the bot, `apps/server`, `packages/shared`, `packages/database`,
the root-level `tests/` directory and `apps/site`; lint covers the whole repository.
`pnpm run lint` and `pnpm -r build` pass. `pnpm run typecheck` currently fails on
three `PORT` accesses in `tests/apps/server/environment.test.ts`, and the 62-file,
342-test Vitest suite has 11 failures in three files; see [Testing](./testing.md).
The catalog-bot input types use `BotVersion.repositoryUrl` as
required by migration `20261128120000`. ESLint ignores the generated Prisma client
and the local `.opencode/` tool artifacts. The `!important` declarations in
`docs/brand-identity/tokens/tokens.css` are intentional and exempted by the ESLint
configuration. See [Testing](./testing.md) for the test inventory and coverage caveats.

## Next steps

- [Architecture](./architecture.md) — how the packages fit together.
- [Modules and API reference](./modules.md) — public exports and edge cases.
- [Data model and storage](./data-model.md) — Prisma models and migration.
- [Configuration](./configuration.md) — every variable and config file.
- [Testing](./testing.md) — suite layout and conventions.
- [Deployment and operations](./deployment.md) — images and Compose stack.
- [Documentation index](./README.md) — all documents in `docs/`.
