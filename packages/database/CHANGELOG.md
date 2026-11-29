# database

## 1.0.1

### Patch Changes

- [`be72c5a`](https://github.com/P4ciuf/veyra/commit/be72c5aa0651b0a2dd03212bbaa82f3a444c6daa) Thanks [@P4ciuf](https://github.com/P4ciuf)! - Align catalog-bot input types with the generated client after migration `20261128120000`: bots no longer carry release fields and releases use `repositoryUrl` instead of `filePath`/`changelog`.

## 1.0.0

### Major Changes

- Baseline breaking change: the package moved from `database/` to
  `packages/database/`, gained typed repositories and hash helpers, and migration
  `20261128120000_add_repository_url_and_update_user_relations` added
  `BotVersion.repositoryUrl` while dropping `Bot.version`, `Bot.filePath`,
  `BotVersion.filePath`, `BotVersion.changelog` and the warned-user relation on
  `Warn`. Tests were updated for the new package path and models. Known
  follow-up: `src/types/bots.ts` and `src/repository/bots.ts` still reference the
  dropped fields, so typecheck and build fail until that drift is fixed.
