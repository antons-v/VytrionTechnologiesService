-- AlterTable: add email verification fields
ALTER TABLE "User"
  ADD COLUMN "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "emailVerificationToken" TEXT,
  ADD COLUMN "emailVerificationExpires" TIMESTAMP(3);

-- Backfill: existing accounts predate email verification, so mark them verified
-- to avoid locking current users (incl. admins) out of login.
UPDATE "User" SET "emailVerified" = true;
