# discord-bot

## 0.2.2

### Patch Changes

- Repair the build configuration after the API directory rename: the root `typecheck` script and the API Dockerfile now use `apps/server`, Compose and nginx consistently use the `server` service name, and the bot Dockerfile copies the `database` workspace so `pnpm deploy` can pack it with its prepack build. ESLint now ignores the generated Prisma client and local `.opencode/` artifacts.
- Updated dependencies [[`be72c5a`](https://github.com/P4ciuf/veyra/commit/be72c5aa0651b0a2dd03212bbaa82f3a444c6daa)]:
  - database@1.0.1

## 0.2.1

### Patch Changes

- Baseline: the loader documents its Windows file-URL handling and its reserved
  message-command counter, the `interactionCreate` event doc was tightened, a
  redundant signal comment was removed, and the image now installs with
  Corepack and builds workspace packages explicitly. No command, event or
  interaction contract changed.
- Updated dependencies []:
  - database@1.0.0
  - shared@0.1.1
