# site

## 1.1.0

### Minor Changes

- Build the public website: shared navbar and footer, home, features, support and legal pages, plus a Docs category with user-facing guides. Reviews are shown as explicitly labelled placeholder data until real review data exists.
- Finalize the public site: add Submit Bot and a clearly marked disabled Dashboard action to the shared navbar, explain both support channels, remove the pricing route, restyle the documented distribution steps, and add per-page SEO metadata, robots, sitemap and security headers.

## 1.0.0

### Major Changes

- Baseline breaking change: every site API except `GET /api/health` was removed —
  the NextAuth catch-all, `POST /api/auth/register` and
  `GET`/`DELETE /api/account/providers` — together with their pages, forms,
  API-only services and tests. The `next-auth` and `@auth/prisma-adapter`
  dependencies and the OAuth environment variables were dropped. The health
  route and its `{ "ok": true }` / 200 contract are unchanged.
