-- CreateEnum
CREATE TYPE "RateType" AS ENUM ('PERCENT', 'FIXED');

-- CreateEnum
CREATE TYPE "PromoterCommissionStatus" AS ENUM ('PENDING', 'PAID');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "promoterCode" TEXT;

-- CreateTable
CREATE TABLE "Promoter" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "discountType" "RateType" NOT NULL DEFAULT 'PERCENT',
    "discountValue" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "commissionType" "RateType" NOT NULL DEFAULT 'PERCENT',
    "commissionValue" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "balance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "totalEarned" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "totalPaid" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "salesCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Promoter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PromoterCommission" (
    "id" TEXT NOT NULL,
    "promoterId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "status" "PromoterCommissionStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PromoterCommission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Promoter_code_key" ON "Promoter"("code");

-- CreateIndex
CREATE INDEX "Promoter_code_idx" ON "Promoter"("code");

-- CreateIndex
CREATE INDEX "Promoter_active_idx" ON "Promoter"("active");

-- CreateIndex
CREATE UNIQUE INDEX "PromoterCommission_orderId_key" ON "PromoterCommission"("orderId");

-- CreateIndex
CREATE INDEX "PromoterCommission_promoterId_idx" ON "PromoterCommission"("promoterId");

-- CreateIndex
CREATE INDEX "PromoterCommission_status_idx" ON "PromoterCommission"("status");

-- AddForeignKey
ALTER TABLE "PromoterCommission" ADD CONSTRAINT "PromoterCommission_promoterId_fkey" FOREIGN KEY ("promoterId") REFERENCES "Promoter"("id") ON DELETE CASCADE ON UPDATE CASCADE;
