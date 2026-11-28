import { defineConfig } from "@prisma/config";

/**
 * Prisma CLI configuration for the `database` package.
 *
 * Points the CLI at the `prisma/schema.prisma` schema and feeds the datasource
 * URL from `DATABASE_CONNECTION_STRING` (the schema intentionally declares no
 * `url`; Prisma 7 reads it from this config). Commands are exposed as package
 * scripts: `pnpm --filter database generate|push|migrate|studio`.
 */
export default defineConfig({
  schema: "prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_CONNECTION_STRING,
  },
});
