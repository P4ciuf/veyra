# Modules and API reference

This document describes the public surface of every module in the repository: what
it exports, how to call it, and the edge cases that are visible from the code. It is
a reference for contributors working on the applications. The high-level picture is
in [Architecture](./architecture.md).

## NestJS API (`apps/server`)

The directory was renamed from `apps/api` to `apps/server` and the npm package is
now named `server`; it is ESM (`"type": "module"`) and compiled imports use
`.js` specifiers. `src/config/environment.ts` exports the `ApiConfig` interface,
the `ApiNodeEnv` union and `validateEnvironment(config)`. The validator accepts a
raw environment record, defaults `NODE_ENV` to `production`, `HOST` to `0.0.0.0`
and `OBSERVE_SERVICE_ID` to `api`, and throws a single error listing every invalid
known value. It also normalizes the Discord, GitHub and Google client values;
blank credentials become `undefined`. `PORT` is no longer read or returned.

`AppModule` registers `ConfigModule.forRoot({ isGlobal: true, validate })` and
`ObserveModule.forRootAsync(...)`, which reads the optional Observe credentials
through `ConfigService`. `main.ts` creates the app with the Observe instrument,
then calls `app.listen(3000, HOST)`: only the host comes from `ConfigService`.
`AppController.getHello()` returns `Hello World!` from `AppService.getHello()`.

## Discord bot (`apps/discordBot`)

The package name is `discord-bot`; the directory is `apps/discordBot`. It runs as
CommonJS (its `package.json` has no `type` field), which allows `loader.ts` to use
`__dirname`.

### `src/main.ts` — entrypoint

The module has no exports. Its side effects run at import time:

- If `ENV.clientId` or `ENV.token` is falsy, it logs `Client ID or Token not found`,
  starts `shutdown()` without awaiting it, and calls `process.exit(1)`.
- Otherwise an async IIFE calls `await new Loaders().LoadAll()`, then
  `await registerCommands()`, then `await dsClient.login(ENV.token)`, then logs the
  logged-in username. Any thrown error is logged as `Bot initialization error: ...`
  and swallowed; a failed REST registration logs its own error and does not block
  login because `registerCommands()` resolves to `false` instead of throwing.
- `SIGINT` logs the signal and awaits `shutdown()`.
- `SIGTERM` logs the signal, awaits `shutdown()`, and sets `process.exitCode = 1`.

### `src/config/env.ts` — `ENV`

```ts
export const ENV: {
  token: string | undefined;
  clientId: string | undefined;
  nodeEnv: string;
};
```

`dotenv.config()` runs at import time and loads `.env` from the process working
directory. `.env.local` and other variants are not read. `ENV` is a snapshot:
changes to `process.env` after the first import have no effect on it.

| Field | Source | Default |
| --- | --- | --- |
| `token` | `process.env.DISCORD_TOKEN` | `undefined` (fatal at startup when missing) |
| `clientId` | `process.env.DISCORD_CLIENT_ID` | `undefined` (fatal at startup when missing) |
| `nodeEnv` | `process.env.NODE_ENV` | `"production"` when unset or empty |

### `src/core/client.ts` — `dsClient`

```ts
export const dsClient: Client & {
  commands: Collection<string, Command>;
  buttons: Collection<string, Button>;
  modals: Collection<string, Modal>;
  menus: Collection<string, Menu>;
};
```

A single `discord.js` `Client` created with five gateway intents: `Guilds`,
`MessageContent`, `GuildMembers`, `GuildMessages`, and `DirectMessages`.
`MessageContent` and `GuildMembers` are privileged and must be enabled in the Discord
developer portal or login fails; the other three are ordinary intents. The four empty `Collection` instances are attached to the same object so
every importer sees the same registries.

Keys used by the loader:

| Collection | Key |
| --- | --- |
| `commands` | `command.data.name` |
| `buttons` | `button.customId` as-is |
| `modals` | `modal.customId` as-is, or the predicate's `toString()` when it is a function |
| `menus` | `menu.customId`, or the function name when it is a function (`"dynamic"` when anonymous) |

### `src/core/loader.ts` — `Loaders`

```ts
export class Loaders {
  public async LoadAll(): Promise<void>;
}
```

Recursively imports interaction modules and registers them on `dsClient`. `LoadAll`
processes five categories in this order: buttons, commands, events, menus, modals,
then logs a single `✓ Total loaded: ...` summary. Missing directories produce a
`Path does not exist: ...` warning and do not abort the run.

Source directories are resolved relative to `loader.ts` itself, so they work both
from source (`tsx`) and from compiled output:

| Category | Directory |
| --- | --- |
| Buttons | `src/handlers/buttons` |
| Commands | `src/commands` |
| Events | `src/events` |
| Menus | `src/handlers/menus` |
| Modals | `src/handlers/modals` |

Only files whose names end in `.ts` or `.js` are imported; subdirectories are
traversed depth-first, and other files (for example `README.txt`) are ignored.

Module unwrapping, in order: a `default` export is used; if that default has its own
`default`, the inner value is used; otherwise one of the named exports `command`,
`event`, `button`, `modal`, or `menu` is used; failing that the whole module object is
returned and validated by the loader. Imports use a `file://` URL with a
`?update=<timestamp>` query so each call produces a fresh module instance instead of
a cached one. An import error is logged and rethrown; each individual loader catches
it and returns a count of `0`.

Validation rules:

| Loader | Required shape | Behavior on failure |
| --- | --- | --- |
| Button | `customId` truthy, `execute` is a function | `Button not loaded from ...` warning, skipped |
| Command | `data` truthy, `execute` is a function | `Command not loaded from ...` warning, skipped |
| Event | `name` truthy, `execute` is a function | `Event not loaded from ...` warning, skipped |
| Menu | `customId` truthy, `execute` is a function | `Menu not loaded from ...` warning, skipped |
| Modal | `customId` truthy, `execute` is a function | `Modal not loaded from ...` warning, skipped |

Additional details worth knowing when writing a module:

- The button loader skips any path containing the substring `events`, a defensive
  guard against a future shared scanner registering an event as a button.
- Events with `once: true` use `client.once`; all others use `client.on`. Every
  gateway argument is forwarded unchanged to `execute`.
- A function-valued menu `customId` is keyed by `Function.name` (or `"dynamic"` for
  an anonymous function); a function-valued modal `customId` is keyed by its full
  source text. The dispatcher still evaluates the original predicate stored on
  the handler, so these modules are reachable at runtime.
- The `messageCommands` counter exists but is never incremented by any loader.

### `src/core/dispatcher.ts` — `dispatchInteraction()`

```ts
export async function dispatchInteraction(interaction: Interaction): Promise<void>;
```

Routes one `interactionCreate` payload to the loaded handler. Slash commands are
looked up by `commandName`; buttons, select menus and modals by `customId`, first
as a static collection key and then by evaluating any predicate found as a key
or on the handler object. Other interaction types are ignored. A missing handler
produces a `No ... handler registered for: ...` warning; a rejected handler is
logged as `Interaction handler failed: ...` and never propagated to the event
listener. The dispatcher depends on the registries on `dsClient`, so it must run
after `LoadAll()`.

### `src/core/registerCommands.ts` — `registerCommands()`

```ts
export async function registerCommands(): Promise<boolean>;
```

Builds the JSON of every loaded command with `data.toJSON()` and calls
`REST.put(Routes.applicationCommands(ENV.clientId), { body })` using
`ENV.token`. The full global command set is replaced, so removed commands are
also cleaned up. Returns `true` on success; missing credentials or a rejected
REST call are logged through the shared logger and return `false`. No new
dependency is needed: `REST` and `Routes` come from the existing `discord.js`.

### `src/events/interactionCreate.ts`

A default-exported `Event` module named `interactionCreate`. The loader discovers
it in `src/events` and subscribes its `execute` with `client.on`. It checks the
gateway argument structurally and forwards it to `dispatchInteraction`; it does
not implement any interaction logic itself.

### `src/core/shutdown.ts` — `shutdown()`

```ts
export async function shutdown(): Promise<void>;
```

Calls `await dsClient.destroy()` and logs `Client successfully destroyed`. It never
rejects: a destroy failure is logged as `Bot shutdown error: ...`. `main.ts` calls it
for missing credentials and on both termination signals, but not for boot
initialization errors.

### `src/types/interactions.ts` — interaction contracts

These interfaces describe the shape each loader accepts. `execute` is awaited by
`dispatchInteraction`; the loader itself does not invoke handlers except for events,
which are subscribed directly.

```ts
interface Command {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder | SlashCommandSubcommandsOnlyBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

interface Button {
  customId: string | ((id: string) => boolean);
  execute: (interaction: ButtonInteraction) => Promise<void>;
}

interface Event {
  name: string;
  once?: boolean;
  execute: (...args: unknown[]) => Promise<void> | void;
}

interface Menu {
  customId: string;
  execute: (interaction: StringSelectMenuInteraction) => Promise<void>;
}

type Modal = {
  customId: string | ((id: string) => boolean);
  execute: (interaction: ModalSubmitInteraction) => void;
};
```

Two runtime deviations are intentional and visible in the loader: a function
`customId` is accepted for menus even though `Menu` declares only `string`, and a
`Modal`'s `execute` is synchronous while the other handlers are asynchronous.

## Shared package (`shared`)

`shared/src/index.ts` exports exactly one symbol:

```ts
export { logger } from "./utils/logger";
```

The package uses `dist/index.js` as its entry point, so consumers write
`import { logger } from "shared"`. There are no path aliases in application code.

### `logger`

```ts
logger.error(message: string, meta?: unknown): void;
logger.warn(message: string, meta?: unknown): void;
logger.info(message: string, meta?: unknown): void;
logger.debug(message: string, meta?: unknown): void;
```

A facade over a single Winston logger. `meta` is appended to the formatted line as
JSON when present.

| Method | Console | Rotating file `logs/app-<date>.log` |
| --- | --- | --- |
| `error` | Yes | Yes |
| `warn` | Yes | Yes |
| `info` | Yes (`info` threshold) | No |
| `debug` | Only when `NODE_ENV=development` at import time | No |

The log directory is `<process cwd>/logs` and is created eagerly. Files rotate daily
with a seven-day retention policy. The console formatter colours an entire line by
severity; the file formatter uses the same layout without ANSI escapes. `NODE_ENV` is
captured when the module is imported — changing it later has no effect.

Do not use `console` in application code; use this facade.

## Database package (`database`)

### `src/index.ts` — package barrel

```ts
export { prisma } from "./setup";
export { PrismaPg } from "@prisma/adapter-pg";
export * from "./client";
export * from "./hash";
export * from "./repository";
export * from "./types";
```

The barrel re-exports the generated Prisma surface through `src/client.ts`,
including `PrismaClient`, the `Prisma` namespace and generated enums, plus the
lazily initialized `prisma` singleton, the Argon2id helpers, and the repository
functions with their custom types. `@prisma/client` is deliberately not
re-exported: with the custom output it is a facade to an ungenerated directory,
and exporting it here would duplicate every member (TS2308). Importing the barrel
does not read environment variables or construct a client: the singleton resolves
those on first use, and repositories read their delegates inside each function
for the same reason. A generated Prisma client must exist
(`pnpm --filter database generate`) before this module can be imported.

### `src/client.ts` — generated client relay

```ts
export * from "../generated/client";
```

A single re-export that every database module uses for Prisma symbols. Keeping one
relay avoids ambiguous re-exports and never loads the `@prisma/client` facade. The
package also exposes the generated entry directly as `database/prisma` through its
`exports` map.

### `src/env.ts` — `ENV`

```ts
export const ENV: { databaseUrl: string | undefined };
```

A snapshot of `process.env.DATABASE_CONNECTION_STRING` taken at import time. The
host process supplies the value (Compose for the applications, the shell for the
Prisma CLI); neither this module nor `prisma.config.ts` reads a package-local
`.env` file (see [Configuration](./configuration.md#database-variables-in-detail)).

### `src/setup.ts` — `prisma`

```ts
export const prisma: PrismaClient;
```

A proxy around a Prisma client that is constructed on first property access from a
`PrismaPg` adapter and the live `DATABASE_CONNECTION_STRING` (falling back to
`ENV.databaseUrl`). It throws `DATABASE_URL not found in environment variables`
when the value is missing or empty, but only on first use, so importing the barrel
is side-effect free. The message keeps a historical name even though the variable
actually read is `DATABASE_CONNECTION_STRING`. The package `exports` map exposes the
root entry and the generated client as `database/prisma`, so this singleton is
reachable through the barrel, not a `database/src/setup` subpath. No application
imports it today: the retained repositories and their root-level tests use it
directly.

### `src/hash.ts` — password helpers

```ts
export async function createHash(password: string): Promise<string>;
export async function verifyHash(password: string, hashedPassword: string): Promise<boolean>;
```

`createHash` derives Argon2id hashes with `memoryCost: 19456`, `timeCost: 2` and
`parallelism: 1`; `verifyHash` delegates to `argon2.verify` and reads the
parameters back from the encoded hash, so changing these constants affects only
hashes created afterwards. The user repository uses both helpers; they are
reachable through the barrel.

### `src/repository/` and `src/types/` — data access

Domain modules (`user`, `warn`, `ticket`, `reviews`, `privateTest`,
`distribution`, `bots`, `authorizedDeveloper`, `auth`) export
`create`/`find`/`delete` helpers, with `update` helpers only where the model is
editable (`user`, `ticket`, `authorizedDeveloper`, `account`, `session`, `bot`);
`warn`, `distribution`, `reviews` and `privateTest` have no update helper, and
`user` has no delete helper. Finders take Prisma `WhereInput` filters and, except
for the list helpers, have a `getOrThrow` overload that switches from `findFirst`
to `findFirstOrThrow`. Relation writes accept scalar foreign keys (`botId`,
`versionId`, `categoryName`, `categoryDiscordId`, `discordUserId`, `userId`) and
translate them into Prisma `connect` blocks; `createDistribution` connects the
optional user only when an id is supplied and derives the 72-hour `expiresAt`
itself. The composite keys of `Account` and `VerificationToken` are exposed as
`{ provider, providerAccountId }` and `{ identifier, token }`, then mapped onto
Prisma's compound unique inputs.

The current schema stores release metadata on `BotVersion`: `version` is unique
per bot and `repositoryUrl` holds the public source URL, while `Bot` keeps only
its name and category relation. `Distribution.userId` is nullable, so a package
can exist without a site owner. `Warn` has a single `User` relation
(`warnAddByUser`); `warnedDiscordUserId` is a plain Discord id with no foreign
key. The repository input types pick the current `name`, `version` and
`repositoryUrl` fields from the generated client; see the migration notes in
[Data model and storage](./data-model.md).

The companion `src/types/` modules define the public inputs and results with
`Pick`/`Omit` over the generated model and Prisma input types, and
`Prisma.*GetPayload` for results that include relations (`FullBot`, `TotalTicket`,
`FullReview`, `SafeUser`, `FullAuthorizationRequest`, ...). The `auth` and
`authorizedDeveloper` modules share `satisfies Prisma.*Select` constants with
their types, so a single selection drives both the query and its return type:
OAuth tokens, session tokens and `User.passwordHash` are never selected. No
application consumes these helpers yet; they are a typed surface for future
platform code, covered by root-level tests. `BotVersion` and
`VerificationToken` have no update helper: releases are immutable and tokens are
single-use.

### `prisma.config.ts`

Default-exports a `defineConfig` object with `schema: "prisma"`, migrations at
`prisma/migrations`, and `datasource.url` from `process.env.DATABASE_CONNECTION_STRING`.
The value comes from the host environment (Compose injects it into the `migrate`
container); no `.env` file is loaded by the config itself.

## Website (`apps/site`)

### `src/app/layout.tsx`

```tsx
export const metadata: Metadata;
export default function RootLayout({ children }: { children: React.ReactNode });
```

Exports browser metadata with title `Veyra`, a public description, `metadataBase`,
Open Graph and Twitter defaults and a `robots` policy. `RootLayout`
renders the `<html lang="en">` shell, mounts the `Geist` and `Geist_Mono` CSS
variables, imports `./globals.css`, and gives `<body>` a full-height flex-column
layout. `globals.css` maps those font variables onto `--vy-font-sans` and
`--vy-font-mono`, so component styles use tokens only. Every public route shares
the same shell: a "Skip to main content" link, `Navbar`, a `<main id="main-content">`
landmark and `Footer`.

### `src/app/(home)/page.tsx`

```tsx
export default function Home();
```

Server component rendering the landing page at `/`. It presents the product
promise from the brand guidelines, the documented distribution flow, the current
implementation status and a reviews section. The former `src/app/page.tsx`
placeholder was moved into the `(home)` route group.

### `src/components/` and `src/content/`

`Navbar` is a client component: it reads `usePathname()` to set `aria-current`,
uses a 44px button to toggle a keyboard-accessible mobile drawer, and closes that
drawer on Escape. The desktop and mobile actions are `Submit Bot`, a link to the
documented `/docs/submit-a-bot` guide, and `Dashboard`, a disabled button labelled
"planned" because no dashboard route exists. `Footer` renders grouped links from
`src/content/site.ts`. `ReviewsSection` reads `src/content/reviews.ts`, which
contains explicitly labelled placeholder entries because the repository has no
review data. `Section`, `PageHeader`, `Note` and `Icon` are the shared
presentational helpers. `DocsSidebar` renders the registry from
`src/content/docs-nav.ts`. `src/content/seo.ts` builds unique per-page metadata
from `siteUrl`, which comes from `NEXT_PUBLIC_SITE_URL`.

### Public routes and docs category

`/features`, `/support` and `/legal` describe the platform and its policies using
only documented facts; planned features are labelled as such. The support page
presents the two channels (official Discord server and website ticket) and marks
unpublished invite, registration, login and ticket destinations as placeholders.
`not-found.tsx` returns the standard 404 page for unknown routes, including the
retired `/pricing` URL; `robots.ts` and `sitemap.ts` publish only current routes.
`/docs` is the docs index; `src/app/docs/layout.tsx` wraps the guides in the
sidebar plus a 720px reading column. The guides under `/docs/add-a-bot`,
`/docs/configure-variables`, `/docs/submit-a-bot`, `/docs/manifest` and
`/docs/commands` are user-facing; the first and the last are explicitly marked
incomplete where the repository has no end-user steps or command list.

### `src/app/api/health/route.ts`

```ts
export function GET(): Response;
```

Returns `Response.json({ ok: true })` with status 200. The handler has no
parameters, dependencies or error branch and is consumed by the `site` healthcheck
in `docker-compose.yaml`. It is the site's only API endpoint: the former
authentication, registration and linked-provider routes, their UI pages and their
shared form helpers were removed with them. The separate NestJS service in
`apps/server` exposes `GET /` (see the first section of this document).

### `next.config.ts`

Default-exports a `NextConfig` object with `cacheComponents: true`,
`partialPrefetching: true`, a Turbopack rule mapping `*.css` to the
`@tailwindcss/turbopack` loader, and baseline security headers for every route.
Tailwind is configured as a Turbopack rule rather than a PostCSS plugin because
Turbopack is enabled.

## Related documents

- [Architecture](./architecture.md)
- [Data model and storage](./data-model.md)
- [Configuration](./configuration.md)
- [Testing](./testing.md)
- [Documentation index](./README.md)
