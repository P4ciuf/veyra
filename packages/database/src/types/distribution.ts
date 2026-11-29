import { Prisma } from "../client";

/**
 * Input for `createDistribution`: display metadata, the generated archive
 * path, and the ids of the bot, version and optional owning user. `expiresAt`
 * is computed by the helper instead of being accepted here.
 */
type CreateDistribution = Pick<
  Prisma.DistributionCreateInput,
  "displayName" | "description" | "packagePath"
> & {
  botId: string;
  versionId: string;
  userId?: string;
};

export type { CreateDistribution };
