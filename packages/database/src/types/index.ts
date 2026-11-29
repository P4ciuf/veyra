/**
 * Barrel for the public input, filter and result types of the repositories.
 *
 * Each domain module contributes `Pick`/`Omit` aliases over generated Prisma
 * model and input types, plus `Prisma.*GetPayload` results where relations are
 * included. Grouping them here lets repository modules import every contract
 * from one path without importing the generated client directly.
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
