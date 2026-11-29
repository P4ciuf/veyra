# Data model and storage

This document describes the Prisma schema, the generated client, and how the data
layer is intended to be used. The schema is split across
`packages/database/prisma/schema/*.prisma` files and applied through seven SQL
migrations in `packages/database/prisma/migrations/`; the generator writes its
client to `packages/database/generated/client`. The Better Auth fields described
below are present in the schema but have no SQL migration yet; see
[Known gaps in the model](#known-gaps-in-the-model).

**Current status:** no application reads or writes these tables. The
authentication, registration and account APIs that used `User`, `Account`,
`Session` and `VerificationToken` were removed; the health endpoint has no
database dependency. The typed repository layer in `packages/database/src/repository/`
covers the models for future platform code and is exercised by root-level tests.
The remaining models describe the planned features in [ROADMAP.md](../ROADMAP.md).

## Connection and client construction

The datasource provider is `postgresql`. `schema.prisma` declares no `url`; the URL
is supplied by `packages/database/prisma.config.ts` from
`DATABASE_CONNECTION_STRING`. The generator has a custom output,
`../generated/client`; `packages/database/src/client.ts` is the single relay from
which every module imports Prisma symbols, and `database/prisma` exposes that
generated entry as a package subpath. The runtime singleton in
`packages/database/src/setup.ts` builds a `PrismaPg` driver adapter from
the same variable and passes it to `PrismaClient`. See
[Configuration](./configuration.md#database-variables-in-detail).

Commands exposed by `database/package.json`:

| Command | Effect |
| --- | --- |
| `pnpm --filter database generate` | Generates the client from `prisma/` |
| `pnpm --filter database format` | Formats the Prisma schema |
| `pnpm --filter database push` | Pushes the schema to the database |
| `pnpm --filter database migrate` | Runs `prisma migrate dev` |
| `pnpm --filter database studio` | Opens Prisma Studio |

Run them through the package filter so the Prisma CLI executes with `database/` as
its working directory; a bare `prisma` invocation from the repository root finds
neither `prisma.config.ts` nor the schema.

## Entity overview

```mermaid
erDiagram
    User ||--o{ Ticket : "discordUserId"
    User ||--o{ TicketMessage : "discordUserId"
    User ||--o{ Reviews : "discordUserId"
    User ||--o{ botAddRequest : "discordUserId"
    User ||--o{ AuthorizationRequest : "discordUserId"
    User ||--o{ Warn : "warnAddByDiscordUserId"
    User ||--o{ Account : "provider + providerAccountId"
    User ||--o{ Session : "sessionToken"
    BotCategory ||--o{ Bot : "categoryName"
    Bot ||--o{ BotVersion : "botId"
    Bot ||--o{ Distribution : "botId"
    BotVersion ||--o{ Distribution : "versionId"
    User |o--o{ Distribution : "userId"
    Ticket ||--o{ TicketMessage : "ticketId"
    PrivateTestCategory ||--o{ PrivateTestChannel : "discordId"
```

Most primary keys are `String` values generated with `cuid()`. `Warn.id` is the only
`Int` key and uses `autoincrement()`. The platform models (`User`, `BotCategory`,
`Bot`, `botAddRequest`, `AuthorizationRequest`, `PrivateTestCategory`,
`PrivateTestChannel`, `Reviews`, `Ticket`, `TicketMessage` and `Warn`) carry
`createdAt` (`@default(now())`) and `updatedAt` (`@updatedAt`) fields, as do the
new `BotVersion` and `Distribution` models. The three
NextAuth adapter models (`Account`, `Session`, `VerificationToken`) do not declare
timestamps.

## Models

### `User`

A platform user, optionally linked to a Discord account.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `discordId` | `String?` | Unique; stable Discord snowflake id stored as a string to avoid precision loss; `null` until a Discord sign-in links it |
| `username` | `String` | Required |
| `avatarHash` | `String?` | Optional |
| `avatarUrl` | `String?` | Optional; mirrors `image` for site display |
| `email` | `String` | Required; unique; changing it resets `emailVerified` to null |
| `emailVerified` | `DateTime?` | Timestamp from the retired NextAuth email flow; `null` for OAuth users |
| `authEmailVerified` | `Boolean` | Boolean mirror of Better Auth's `emailVerified` field; defaults to `false` and leaves the legacy timestamp untouched |
| `image` | `String?` | Avatar URL originally written by the NextAuth adapter; mirrored into `avatarUrl` |
| `passwordHash` | `String?` | Argon2 hash written by the legacy user repository; nullable because Better Auth stores credential hashes on `BetterAuthAccount.password` |
| `authorizedDeveloper` | `Boolean` | Defaults to `false` |
| `role` | `UserRoles` | Defaults to `USER` |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |

Relations: `tickets`, `ticketMessages`, `reviews`, `addBotRequests`,
`AuthorizationRequests`, the single `addWarns` relation (warnings issued by the
user), `distributions`, plus `accounts` and `sessions` retained from the NextAuth
adapter. Several other models reference `discordId`, so the nullable link is
effectively required for those records.

The authentication code that wrote `discordId` from a Discord OAuth profile was
removed with the account APIs. The column remains nullable and is kept as the
stable Discord identifier referenced by tickets, warnings and authorization
requests. The backfill migration below still updates historical rows from
`Account.providerAccountId`.

Better Auth compatibility changed two columns without a migration: its boolean
`emailVerified` maps to `authEmailVerified` so the legacy timestamp is preserved,
and `passwordHash` became optional because Better Auth keeps credential hashes on
its account rows. The legacy `updateUser` helper rejects a password check when
the user has no local `passwordHash`.

### `Account`

An external OAuth identity linked to a `User`: one row per provider and provider
account id, with a composite primary key `(provider, providerAccountId)`. `userId`
references `User.id` with `ON DELETE CASCADE`. It stores the tokens NextAuth needs
(`access_token`, `refresh_token`, `id_token`, `expires_at`, `token_type`, `scope`,
`session_state`, all nullable). The removed GitHub, Google and Discord sign-ins created or reused these rows.
`type` is `oauth` for the three providers; the model is retained for adapter
parity and for the typed repository layer.

### `Session`

A database session owned by the NextAuth adapter: `sessionToken` is unique,
`userId` references `User.id` with `ON DELETE CASCADE`, and `expires` is a timestamp.
The removed site used JWT sessions because the Credentials provider cannot use
database sessions, so no rows were written; the table is kept for adapter parity.

### `VerificationToken`

Passwordless-email token store required by the adapter: `identifier`, `token`
(unique) and `expires`, with a composite unique index on `(identifier, token)`.
No email provider is registered, so the table is unused.

### `UserRoles` (enum)

`ADMIN`, `STAFF`, `AUTHORIZED_DEVELOPER`, `USER`. `ADMIN` and `STAFF` are staff roles;
`AUTHORIZED_DEVELOPER` grants publishing rights.

### `BotCategory`

Groups bots in the catalog. `name` is unique and is also the foreign key referenced
by `Bot.categoryName`. Fields: `id` (`cuid()`), `name`, `createdAt`, `updatedAt`, and
the `Bots` relation.

### `Bot`

A published catalog entry.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `name` | `String` | Required |
| `categoryName` | `String` | Foreign key to `BotCategory.name` |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |

The relation to `BotCategory` uses `ON DELETE RESTRICT ON UPDATE CASCADE` in the
migration. `Bot` itself holds no version or artifact path: publishing a new
release creates a `BotVersion` row.

### `BotVersion`

An immutable, independently addressable release of a catalog bot. This replaces
the single-version model with a history: a new release is a new row, so an older
version keeps its own metadata and repository URL.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `botId` | `String` | Foreign key to `Bot.id`, `ON DELETE CASCADE` |
| `version` | `String` | Semver release identifier; unique together with `botId` |
| `repositoryUrl` | `String` | Public source repository URL of this release (required; declared in `veyra.json`) |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |

The `@@unique([botId, version])` constraint prevents publishing the same version
twice for one bot. Distributions reference a `BotVersion` with `ON DELETE RESTRICT`,
so a release that was handed to users cannot be removed silently.

Under the catalog model, one row corresponds to a release published from one
branch of the bot's own GitHub repository. The schema stores the version string
and the repository URL but no branch column, so the mapping from a row to a
branch is established by the publication flow, not by the database. See [Veyra Bot Metadata Specification](./specifications/bot-metadata.md#2-file-location-and-naming).

### `Distribution`

A generated package from one specific bot version, optionally linked to one site
user. This is the storage half of the planned distribution flow; no application
code writes these rows yet.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `botId` | `String` | Foreign key to `Bot.id`, `ON DELETE CASCADE` |
| `versionId` | `String` | Foreign key to `BotVersion.id`, `ON DELETE RESTRICT` |
| `userId` | `String?` | Optional foreign key to `User.id`, `ON DELETE CASCADE` |
| `displayName` | `String?` | Non-secret name mirrored into `global_settings.json` |
| `description` | `String?` | Non-secret description mirrored into `global_settings.json` |
| `packagePath` | `String` | Location of the generated archive |
| `expiresAt` | `DateTime` | Expiry of the signed link (72 hours after generation) |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |

`userId` is nullable and references `User.id`, not `discordId`: email/password users
have no Discord id but still need a distribution history, and a package can exist
before an owner is linked. Environment values supplied by the user
are written only into the generated `.env` and are never stored here; the signed
download URL is derived on demand from `packagePath` and checked against
`expiresAt`, so no long-lived credential is kept. Indexes on `(userId, createdAt)`
and `expiresAt` support the history view and cleanup of expired packages.

### `botAddRequest`

A user's request to add a bot to the catalog. Note the lowercase model name, which
is the current Prisma identifier and is retained to avoid a rename-only migration.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `discordUserId` | `String` | Foreign key to `User.discordId`, `ON DELETE CASCADE` |
| `githubRepository` | `String` | Required |
| `botName` | `String` | Required |
| `version` | `String` | Required |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |

### `AuthorizationRequest`

A developer's request to be authorized to publish bots, reviewed by staff.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `discordUserId` | `String` | Foreign key to `User.discordId`, `ON DELETE CASCADE` |
| `githubAccount` | `String` | Required |
| `portfolioLink` | `String?` | Optional |
| `status` | `AuthorizationRequestStatus` | Defaults to `PENDING` |
| `managedByDiscordUserId` | `String?` | Staff member handling the request |
| `rejectReason` | `String?` | Reason for a rejection |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |

### `AuthorizationRequestStatus` (enum)

`PENDING`, `ACCEPTED`, `REJECT`.

### `PrivateTestCategory`

A Discord category grouping private test channels for one owner. `discordId` and
`ownerDiscordId` are both unique strings; `id` is a `cuid()` primary key. A category
has a `channels` relation to `PrivateTestChannel`.

### `PrivateTestChannel`

A channel belonging to a private test category.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `discordId` | `String` | Discord channel id (not unique in the schema) |
| `categoryDiscordId` | `String` | Foreign key to `PrivateTestCategory.discordId`, `ON DELETE CASCADE` |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |

### `Reviews`

A user's star rating and written review. The plural model name is the current
Prisma identifier.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `discordUserId` | `String` | Foreign key to `User.discordId`, `ON DELETE RESTRICT` |
| `stars` | `Int` | Required |
| `content` | `String` | Required |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |

There is no relation to `Bot`: associating reviews with catalog bots is not
implemented in the data layer.

### `Ticket`

A support ticket backed by a Discord channel.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | Primary key, `cuid()` |
| `discordChannelId` | `String` | Unique; the backing Discord channel |
| `discordUserId` | `String?` | Optional foreign key to `User.discordId`, `ON DELETE SET NULL` |
| `type` | `TicketType` | Required |
| `reason` | `String` | Required |
| `status` | `TicketStatus` | Defaults to `PENDING` |
| `createdAt`, `updatedAt` | `DateTime` | Timestamps |
| `closedAt` | `DateTime?` | Set when the ticket is closed |

### `TicketType` (enum)

`GENERAL_SUPPORT`, `REPORT_BUG`, `REPORT_USER`, `OTHER`.

### `TicketStatus` (enum)

`PENDING`, `PROGRESS`, `CLOSED`.

### `TicketMessage`

A message posted inside a support ticket. Fields: `id` (`cuid()`),
`ticketId` (foreign key to `Ticket.id`, `ON DELETE CASCADE`), `discordUserId`
(foreign key to `User.discordId`, `ON DELETE RESTRICT`), `content`, `createdAt`,
and `updatedAt`. The `ticket` relation was added in the latest migration.

### `Warn`

A moderation warning issued by one user against another. `id` is an `Int` with
`autoincrement()`. `warnedDiscordUserId` is a plain `String` with no foreign key:
the constraint was dropped in the last migration, so the warned user is not
enforced by the database. `warnAddByDiscordUserId` references `User.discordId`
with `ON DELETE RESTRICT` through the single `warnAddByUser` relation, exposed on
`User` as `addWarns`. `reason`, `createdAt`, and `updatedAt` complete the model.

## Migration

Seven migrations are present in `packages/database/prisma/migrations/`; none of
them covers the Better Auth fields added to `User` in the schema:

- `20261120083712_create_initial_schema/migration.sql` creates the four enums,
  eleven tables, five unique indexes (`BotCategory.name`,
  `PrivateTestCategory.discordId`, `PrivateTestCategory.ownerDiscordId`,
  `Ticket.discordChannelId`, `User.discordId`), and the foreign keys described
  above.
- `20261124103140_add_email_and_password_to_user/migration.sql` adds the nullable
  `email` and `password` columns to `User` and a unique index on `User.email`; the
  next migration renames `password` to `passwordHash`.
- `20261126210534_add_avatar_url_and_rename_password_to_password_hash/migration.sql`
  drops `password`, adds `avatarUrl` and `passwordHash`.
- `20261126233000_add_nextauth_adapter_models/migration.sql` adds `emailVerified` and
  `image` to `User` and creates `Account`, `Session` and `VerificationToken` with
   their indexes and foreign keys. Apply it with `pnpm --filter database migrate`
   against a local database when working on the retained data layer.
- `20261127120000_backfill_discord_id_from_accounts/migration.sql` fills
  `User.discordId` for existing users that already have a Discord `Account` row:
  `Account.providerAccountId` is the stable Discord id that NextAuth uses for
  account lookup. Users with no Discord identity keep NULL and are filled on
  a later Discord identity link. When several Discord accounts are linked, the
  smallest id is chosen; ids already owned by another row are left untouched so
  the unique index and its foreign keys stay valid. The statement is idempotent
   and can be re-run safely.
- `20261127130000_add_distributions_and_bot_versions/migration.sql` creates
   `BotVersion` and `Distribution` with their indexes and foreign keys. It was
   additive when applied, but the following migration removed the mirror columns;
   see the next bullet.
- `20261128120000_add_repository_url_and_update_user_relations/migration.sql` is
   destructive: it drops `Bot.filePath`/`version` and
   `BotVersion.filePath`/`changelog`, adds `BotVersion.repositoryUrl`, makes
   `Distribution.userId` and `Ticket.discordUserId` nullable (the latter with
   `ON DELETE SET NULL`), adds `TicketMessage.ticketId` with `ON DELETE CASCADE`,
   makes `User.email`/`passwordHash` required, and drops the warned-user foreign
   key on `Warn`.

`migration_lock.toml` records `provider = "postgresql"`.

## Known gaps in the model

- No application code writes `BotVersion` or `Distribution` rows yet: the release
  publication flow and the distribution service are still to be implemented. `Bot`
  has no version or artifact path; releases live in `BotVersion` with
  `repositoryUrl`, and no publication flow maintains them yet.
- `Reviews` has no bot relation.
- The lowercase `botAddRequest` and plural `Reviews` identifiers are historical and
  are kept to avoid rename-only migrations.
- The retired OAuth flow left `emailVerified` null for its users; no automatic
  verified-email linking exists anymore (see [Internal API notes](./api_documentation.md)).
- The schema adds `authEmailVerified` and makes `passwordHash` nullable for Better
  Auth, but no SQL migration applies either change. The committed migrations
  still treat `passwordHash` as required, so the schema and a migrated database
  are out of sync until a migration is added.

## Related documents

- [Architecture](./architecture.md)
- [Modules and API reference](./modules.md#database-package-database)
- [Configuration](./configuration.md#database-variables-in-detail)
- [Development workflow](./development.md)
