-- CreateEnum
CREATE TYPE "PromoterApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "PromoterApplication" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "channels" TEXT,
    "message" TEXT,
    "status" "PromoterApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PromoterApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PromoterApplication_userId_key" ON "PromoterApplication"("userId");

-- CreateIndex
CREATE INDEX "PromoterApplication_status_idx" ON "PromoterApplication"("status");

-- CreateIndex
CREATE INDEX "PromoterApplication_createdAt_idx" ON "PromoterApplication"("createdAt");

-- AddForeignKey
ALTER TABLE "PromoterApplication" ADD CONSTRAINT "PromoterApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
