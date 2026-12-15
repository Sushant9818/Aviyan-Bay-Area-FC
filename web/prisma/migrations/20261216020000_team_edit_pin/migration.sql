-- AlterTable
ALTER TABLE "Team" ADD COLUMN "editPinHash" TEXT,
ADD COLUMN "editPinFailures" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "editPinLockedUntil" TIMESTAMP(3);
