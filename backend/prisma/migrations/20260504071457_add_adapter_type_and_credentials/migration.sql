-- AlterTable
ALTER TABLE "Supplier" ADD COLUMN     "adapterType" TEXT NOT NULL DEFAULT 'generic',
ADD COLUMN     "credentials" JSONB;
