-- DropIndex
DROP INDEX "Lead_email_idx";

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "emailSent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "intent" TEXT NOT NULL DEFAULT 'report';

-- CreateIndex
CREATE INDEX "Lead_email_createdAt_idx" ON "Lead"("email", "createdAt");

-- CreateIndex
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");
