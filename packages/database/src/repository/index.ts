/**
 * Barrel for the typed Prisma repository helpers.
 *
 * Re-exports the create/find/update/delete helpers of every domain module so
 * callers can import them from a single entry point. Re-exporting does not
 * resolve the lazy `prisma` singleton: every helper reads its delegate inside
 * its own body, so importing this barrel requires no connection string.
 */
export * from "./user";
export * from "./warn";
export * from "./ticket";
export * from "./reviews";
export * from "./privateTest";
export * from "./distribution";
export * from "./bots";
export * from "./authorizedDeveloper";
export * from "./auth";
