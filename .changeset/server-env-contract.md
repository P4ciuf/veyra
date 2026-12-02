---
"server": major
"veyra": major
---

Rework the server environment contract: remove `PORT` from `ApiConfig` and hardcode the listen port to 3000 in `main.ts`, require the Discord, GitHub and Google OAuth credentials in Compose, rename the workspace package from `api` to `server`, and make nginx depend on the healthy `server` container instead of `site`. Deployments that set `PORT` or rely on the old package name must be updated.
