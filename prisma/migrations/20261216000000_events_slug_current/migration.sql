-- AlterTable
ALTER TABLE "Tournament" ADD COLUMN "slug" TEXT,
ADD COLUMN "isCurrent" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "Tournament_slug_key" ON "Tournament"("slug");
