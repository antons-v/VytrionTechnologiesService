-- AlterTable
ALTER TABLE "Blog" ADD COLUMN     "contentEs" TEXT,
ADD COLUMN     "excerptEs" VARCHAR(2000),
ADD COLUMN     "titleEs" TEXT;

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "nameEs" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "descriptionEs" TEXT,
ADD COLUMN     "titleEs" TEXT;

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "descriptionEs" TEXT,
ADD COLUMN     "featuresEs" JSONB,
ADD COLUMN     "titleEs" TEXT;

-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "descriptionEs" TEXT,
ADD COLUMN     "featuresEs" JSONB,
ADD COLUMN     "titleEs" TEXT;
