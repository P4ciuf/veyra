# database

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
