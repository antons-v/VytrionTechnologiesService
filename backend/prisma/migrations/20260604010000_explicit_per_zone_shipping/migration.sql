-- AlterTable
ALTER TABLE "Product" DROP COLUMN "shippingFast",
DROP COLUMN "shippingNormal";

-- AlterTable
ALTER TABLE "ShippingZone" DROP COLUMN "multiplier";

-- CreateTable
CREATE TABLE "ProductShippingRate" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "zone" INTEGER NOT NULL,
    "normal" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "fast" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductShippingRate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProductShippingRate_productId_idx" ON "ProductShippingRate"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductShippingRate_productId_zone_key" ON "ProductShippingRate"("productId", "zone");

-- AddForeignKey
ALTER TABLE "ProductShippingRate" ADD CONSTRAINT "ProductShippingRate_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
