-- DropForeignKey
ALTER TABLE "Ticket" DROP CONSTRAINT "Ticket_discordUserId_fkey";

-- DropForeignKey
ALTER TABLE "Warn" DROP CONSTRAINT "Warn_warnedDiscordUserId_fkey";

-- AlterTable
ALTER TABLE "Bot" DROP COLUMN "filePath",
DROP COLUMN "version";

-- AlterTable
ALTER TABLE "BotVersion" DROP COLUMN "changelog",
DROP COLUMN "filePath",
ADD COLUMN     "repositoryUrl" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Distribution" ALTER COLUMN "userId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Ticket" ALTER COLUMN "discordUserId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "TicketMessage" ADD COLUMN     "ticketId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "email" SET NOT NULL,
ALTER COLUMN "passwordHash" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_discordUserId_fkey" FOREIGN KEY ("discordUserId") REFERENCES "User"("discordId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketMessage" ADD CONSTRAINT "TicketMessage_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

