# api

## 1.0.1

### Patch Changes

- [`c71e3e3`](https://github.com/P4ciuf/veyra/commit/c71e3e3dd652b4a639088f8f11972aaf7efe7721) Thanks [@P4ciuf](https://github.com/P4ciuf)! - Replace the obsolete `--filter api` selectors in `apps/server/Dockerfile` with `--filter server`, so the NestJS image installs, builds and deploys after the package rename from `api` to `server`.

## 1.0.0

### Major Changes

- Rework the server environment contract: remove `PORT` from `ApiConfig` and hardcode the listen port to 3000 in `main.ts`, require the Discord, GitHub and Google OAuth credentials in Compose, rename the workspace package from `api` to `server`, and make nginx depend on the healthy `server` container instead of `site`. Deployments that set `PORT` or rely on the old package name must be updated.

## 0.1.1

### Patch Changes

- Repair the build configuration after the API directory rename: the root `typecheck` script and the API Dockerfile now use `apps/server`, Compose and nginx consistently use the `server` service name, and the bot Dockerfile copies the `database` workspace so `pnpm deploy` can pack it with its prepack build. ESLint now ignores the generated Prisma client and local `.opencode/` artifacts.
- Updated dependencies [[`be72c5a`](https://github.com/P4ciuf/veyra/commit/be72c5aa0651b0a2dd03212bbaa82f3a444c6daa)]:
  - database@1.0.1

## 0.1.0

### Minor Changes

- Baseline entry for the new `api` package: a NestJS service with validated
  `@nestjs/config` environment handling, explicit `HOST`/`PORT` binding,
  optional Observe telemetry, a root liveness route, a multi-stage Dockerfile
  and a Compose service published through nginx at `/api/`. Tests live in
  `tests/apps/server/`.

### Patch Changes

- Updated dependencies []:
  - database@1.0.0
  - shared@0.1.1
