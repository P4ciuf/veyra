/**
 * Database configuration resolved once at import time from the process
 * environment.
 *
 * Values are snapshotted when this module is first imported: later changes to
 * `process.env` have no effect on this object.
 */
export const ENV = {
  /**
   * Fallback PostgreSQL connection string consumed by the Prisma driver adapter
   * in `setup.ts`; `setup.ts` throws on the first `prisma` property access when
   * neither the live `process.env` value nor this snapshot is set.
   */
  databaseUrl: process.env.DATABASE_CONNECTION_STRING,
};
