-- CreateEnum
CREATE TYPE "SupplierOrderStatus" AS ENUM ('CREATED', 'SENT', 'ACCEPTED', 'SHIPPED', 'DELIVERED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RetryJobStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'DEAD');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "OrderStatus" ADD VALUE 'PAYMENT_PENDING';
ALTER TYPE "OrderStatus" ADD VALUE 'PAID';
ALTER TYPE "OrderStatus" ADD VALUE 'SENT_TO_SUPPLIER';
ALTER TYPE "OrderStatus" ADD VALUE 'SUPPLIER_ACCEPTED';
ALTER TYPE "OrderStatus" ADD VALUE 'FAILED_SUPPLIER';
ALTER TYPE "OrderStatus" ADD VALUE 'REFUND_PENDING';
ALTER TYPE "OrderStatus" ADD VALUE 'REFUNDED';

-- CreateTable
CREATE TABLE "Supplier" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierVariantMap" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "localProductId" TEXT,
    "localVariantId" TEXT,
    "supplierSku" TEXT NOT NULL,
    "supplierProductId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplierVariantMap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierOrder" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "supplierOrderId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "status" "SupplierOrderStatus" NOT NULL DEFAULT 'CREATED',
    "shippingMethod" TEXT NOT NULL DEFAULT 'standard',
    "estimatedShipDate" TIMESTAMP(3),
    "trackingNumber" TEXT,
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "lastAttemptAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplierOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierWebhookEvent" (
    "id" TEXT NOT NULL,
    "supplierOrderId" TEXT,
    "eventId" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplierWebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierRetryJob" (
    "id" TEXT NOT NULL,
    "supplierOrderId" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "attemptNumber" INTEGER NOT NULL,
    "status" "RetryJobStatus" NOT NULL DEFAULT 'PENDING',
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplierRetryJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SupplierVariantMap_supplierId_idx" ON "SupplierVariantMap"("supplierId");

-- CreateIndex
CREATE INDEX "SupplierVariantMap_localProductId_idx" ON "SupplierVariantMap"("localProductId");

-- CreateIndex
CREATE INDEX "SupplierVariantMap_localVariantId_idx" ON "SupplierVariantMap"("localVariantId");

-- CreateIndex
CREATE UNIQUE INDEX "SupplierVariantMap_supplierId_localVariantId_key" ON "SupplierVariantMap"("supplierId", "localVariantId");

-- CreateIndex
CREATE UNIQUE INDEX "SupplierVariantMap_supplierId_localProductId_key" ON "SupplierVariantMap"("supplierId", "localProductId");

-- CreateIndex
CREATE UNIQUE INDEX "SupplierOrder_idempotencyKey_key" ON "SupplierOrder"("idempotencyKey");

-- CreateIndex
CREATE INDEX "SupplierOrder_orderId_idx" ON "SupplierOrder"("orderId");

-- CreateIndex
CREATE INDEX "SupplierOrder_supplierOrderId_idx" ON "SupplierOrder"("supplierOrderId");

-- CreateIndex
CREATE INDEX "SupplierOrder_status_idx" ON "SupplierOrder"("status");

-- CreateIndex
CREATE INDEX "SupplierOrder_createdAt_idx" ON "SupplierOrder"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "SupplierWebhookEvent_eventId_key" ON "SupplierWebhookEvent"("eventId");

-- CreateIndex
CREATE INDEX "SupplierWebhookEvent_supplierOrderId_idx" ON "SupplierWebhookEvent"("supplierOrderId");

-- CreateIndex
CREATE INDEX "SupplierWebhookEvent_eventId_idx" ON "SupplierWebhookEvent"("eventId");

-- CreateIndex
CREATE INDEX "SupplierRetryJob_status_scheduledAt_idx" ON "SupplierRetryJob"("status", "scheduledAt");

-- CreateIndex
CREATE INDEX "SupplierRetryJob_supplierOrderId_idx" ON "SupplierRetryJob"("supplierOrderId");

-- AddForeignKey
ALTER TABLE "SupplierVariantMap" ADD CONSTRAINT "SupplierVariantMap_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplierOrder" ADD CONSTRAINT "SupplierOrder_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplierOrder" ADD CONSTRAINT "SupplierOrder_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplierWebhookEvent" ADD CONSTRAINT "SupplierWebhookEvent_supplierOrderId_fkey" FOREIGN KEY ("supplierOrderId") REFERENCES "SupplierOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplierRetryJob" ADD CONSTRAINT "SupplierRetryJob_supplierOrderId_fkey" FOREIGN KEY ("supplierOrderId") REFERENCES "SupplierOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
