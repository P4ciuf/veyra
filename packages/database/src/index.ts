/**
 * Entry point of the `database` workspace package.
 *
 * Re-exports the generated Prisma surface (model types, enums, the `Prisma`
 * namespace and `PrismaClient`) from `client.ts`, the single relay to this
 * package's custom-output generated client. `@prisma/client` is deliberately
 * not re-exported: with a custom output it is a facade pointing at an
 * ungenerated directory, and adding it here would duplicate every generated
 * member and make the barrel ambiguous (TS2308).
 *
 * Also exported are the `PrismaPg` driver adapter used by consumers that
 * build their own client, the shared `prisma` singleton from `setup.ts`, the
 * repository helpers with their custom input/filter/result types, and the
 * Argon2id password helpers. The singleton is lazily initialized: importing
 * this barrel neither constructs a client nor requires
 * `DATABASE_CONNECTION_STRING`; the guard runs on first use.
 *
 * A generated Prisma client (`pnpm --filter database generate`, also run by
 * `prebuild`) must exist before this module can be imported.
 */
export { prisma } from "./setup";
export { PrismaPg } from "@prisma/adapter-pg";
export * from "./client";
export * from "./hash";
export * from "./repository";
export * from "./types";
