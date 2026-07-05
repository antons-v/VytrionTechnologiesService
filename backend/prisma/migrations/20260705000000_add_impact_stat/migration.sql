-- CreateTable
CREATE TABLE "ImpactStat" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "monthDonation" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monthGoal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalDonated" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ImpactStat_pkey" PRIMARY KEY ("id")
);
