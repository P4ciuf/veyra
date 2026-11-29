# api

## 0.1.1

### Patch Changes

- Updated dependencies [[`be72c5a`](https://github.com/P4ciuf/veyra/commit/be72c5aa0651b0a2dd03212bbaa82f3a444c6daa)]:
  - database@1.0.1

## 0.1.0

### Minor Changes

- Baseline entry for the new `api` package: a NestJS service with validated
  `@nestjs/config` environment handling, explicit `HOST`/`PORT` binding,
  optional Observe telemetry, a root liveness route, a multi-stage Dockerfile
  and a Compose service published through nginx at `/api/`. Tests live in
  `tests/apps/api/`.

### Patch Changes

- Updated dependencies []:
  - database@1.0.0
  - shared@0.1.1
