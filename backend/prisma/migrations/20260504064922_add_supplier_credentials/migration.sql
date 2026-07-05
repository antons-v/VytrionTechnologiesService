-- AlterTable
ALTER TABLE "Supplier" ADD COLUMN     "apiBaseUrl" TEXT,
ADD COLUMN     "apiKey" TEXT,
ADD COLUMN     "hmacSecret" TEXT,
ADD COLUMN     "maxRetries" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "timeoutMs" INTEGER NOT NULL DEFAULT 10000,
ADD COLUMN     "webhookFormat" TEXT NOT NULL DEFAULT 'generic';
