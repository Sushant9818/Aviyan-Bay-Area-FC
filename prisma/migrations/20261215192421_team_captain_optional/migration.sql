-- DropForeignKey
ALTER TABLE "Team" DROP CONSTRAINT "Team_captainUserId_fkey";

-- AlterTable
ALTER TABLE "Team" ALTER COLUMN "captainUserId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_captainUserId_fkey" FOREIGN KEY ("captainUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
