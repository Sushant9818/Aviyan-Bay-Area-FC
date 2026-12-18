-- AlterTable
ALTER TABLE "Tournament" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'TEAM',
ADD COLUMN "details" TEXT;
