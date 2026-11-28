# site

## 1.0.0

### Major Changes

- Baseline breaking change: every site API except `GET /api/health` was removed —
  the NextAuth catch-all, `POST /api/auth/register` and
  `GET`/`DELETE /api/account/providers` — together with their pages, forms,
  API-only services and tests. The `next-auth` and `@auth/prisma-adapter`
  dependencies and the OAuth environment variables were dropped. The health
  route and its `{ "ok": true }` / 200 contract are unchanged.
