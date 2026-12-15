-- AlterTable
ALTER TABLE "Tournament" ADD COLUMN     "drawDate" TIMESTAMP(3),
ADD COLUMN     "drawVenue" TEXT,
ADD COLUMN     "entryFee" INTEGER NOT NULL DEFAULT 750;
