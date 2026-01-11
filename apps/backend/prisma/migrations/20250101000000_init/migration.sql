-- CreateTable
CREATE TABLE IF NOT EXISTS "Creator" (
    "wallet" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Creator_pkey" PRIMARY KEY ("wallet")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Plan" (
    "creatorWallet" TEXT NOT NULL,
    "planId" INTEGER NOT NULL,
    "price" TEXT NOT NULL,
    "periodSeconds" INTEGER NOT NULL,
    "splitterWallet" TEXT NOT NULL,
    "metadataHash" VARCHAR(64) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("creatorWallet","planId")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Split" (
    "creatorWallet" TEXT NOT NULL,
    "planId" INTEGER NOT NULL,
    "recipientWallet" TEXT NOT NULL,
    "bps" INTEGER NOT NULL,

    CONSTRAINT "Split_pkey" PRIMARY KEY ("creatorWallet","planId","recipientWallet")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Subscription" (
    "creatorWallet" TEXT NOT NULL,
    "planId" INTEGER NOT NULL,
    "subscriberWallet" TEXT NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "currentStart" TIMESTAMP(3) NOT NULL,
    "currentEnd" TIMESTAMP(3) NOT NULL,
    "nextChargeAt" TIMESTAMP(3),
    "pluginAddress" VARCHAR(48),
    "lastChargeTx" VARCHAR(64),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("creatorWallet","planId","subscriberWallet")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Payment" (
    "txHash" VARCHAR(64) NOT NULL,
    "creatorWallet" TEXT NOT NULL,
    "planId" INTEGER NOT NULL,
    "subscriberWallet" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "kind" VARCHAR(20) NOT NULL,
    "rawPayload" JSONB NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("txHash")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TelegramGate" (
    "creatorWallet" TEXT NOT NULL,
    "channelId" TEXT NOT NULL,
    "botAdminVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TelegramGate_pkey" PRIMARY KEY ("creatorWallet")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Plan_creatorWallet_idx" ON "Plan"("creatorWallet");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Split_creatorWallet_planId_idx" ON "Split"("creatorWallet", "planId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Subscription_creatorWallet_planId_idx" ON "Subscription"("creatorWallet", "planId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Subscription_subscriberWallet_idx" ON "Subscription"("subscriberWallet");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Subscription_status_idx" ON "Subscription"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Subscription_nextChargeAt_idx" ON "Subscription"("nextChargeAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Payment_creatorWallet_planId_idx" ON "Payment"("creatorWallet", "planId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Payment_subscriberWallet_idx" ON "Payment"("subscriberWallet");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Payment_timestamp_idx" ON "Payment"("timestamp");

-- AddForeignKey
ALTER TABLE "Plan" ADD CONSTRAINT IF NOT EXISTS "Plan_creatorWallet_fkey" FOREIGN KEY ("creatorWallet") REFERENCES "Creator"("wallet") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Split" ADD CONSTRAINT IF NOT EXISTS "Split_creatorWallet_planId_fkey" FOREIGN KEY ("creatorWallet", "planId") REFERENCES "Plan"("creatorWallet", "planId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT IF NOT EXISTS "Subscription_creatorWallet_planId_fkey" FOREIGN KEY ("creatorWallet", "planId") REFERENCES "Plan"("creatorWallet", "planId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT IF NOT EXISTS "Payment_creatorWallet_planId_fkey" FOREIGN KEY ("creatorWallet", "planId") REFERENCES "Plan"("creatorWallet", "planId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TelegramGate" ADD CONSTRAINT IF NOT EXISTS "TelegramGate_creatorWallet_fkey" FOREIGN KEY ("creatorWallet") REFERENCES "Creator"("wallet") ON DELETE CASCADE ON UPDATE CASCADE;
