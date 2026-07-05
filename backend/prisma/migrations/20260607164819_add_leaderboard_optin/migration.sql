-- AlterTable
ALTER TABLE "User" ADD COLUMN     "leaderboardAlias" VARCHAR(40),
ADD COLUMN     "leaderboardOptIn" BOOLEAN NOT NULL DEFAULT false;
