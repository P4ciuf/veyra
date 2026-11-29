import { Warn } from "../client";

/** Input for a moderation warning: issuer Discord id, warned user's Discord id and reason. */
type CreateWarn = Pick<Warn, "warnAddByDiscordUserId" | "warnedDiscordUserId" | "reason">;

export type { CreateWarn };
