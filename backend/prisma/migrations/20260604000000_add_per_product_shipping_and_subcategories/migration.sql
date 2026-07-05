-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "parentId" TEXT;

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "shippingMethod" TEXT DEFAULT 'normal',
ADD COLUMN     "shippingPrice" DECIMAL(10,2) DEFAULT 0;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "shippingFast" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "shippingNormal" DECIMAL(10,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "ShippingZone" ADD COLUMN     "fastLabel" TEXT NOT NULL DEFAULT 'Express (2–4 business days)',
ADD COLUMN     "multiplier" DOUBLE PRECISION NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX "Category_parentId_idx" ON "Category"("parentId");

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
