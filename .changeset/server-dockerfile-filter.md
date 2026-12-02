---
"server": patch
"veyra": patch
---

Replace the obsolete `--filter api` selectors in `apps/server/Dockerfile` with `--filter server`, so the NestJS image installs, builds and deploys after the package rename from `api` to `server`.
