-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "homePosition" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "showOnHome" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Category_showOnHome_homePosition_idx" ON "Category"("showOnHome", "homePosition");
