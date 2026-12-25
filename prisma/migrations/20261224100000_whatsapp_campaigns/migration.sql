-- CreateTable
CREATE TABLE "public"."WhatsappCampaign" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "mediaUrl" TEXT,
    "dailyCap" INTEGER NOT NULL DEFAULT 50,
    "spacingSeconds" INTEGER NOT NULL DEFAULT 0,
    "riskAccepted" BOOLEAN NOT NULL DEFAULT false,
    "segment" JSONB,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhatsappCampaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."WhatsappCampaignItem" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "skipReason" TEXT,
    "providerId" TEXT,
    "error" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WhatsappCampaignItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."WhatsappOptOut" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "reason" TEXT NOT NULL DEFAULT 'requested',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WhatsappOptOut_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WhatsappCampaign_status_createdAt_idx" ON "public"."WhatsappCampaign"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "WhatsappCampaignItem_campaignId_leadId_key" ON "public"."WhatsappCampaignItem"("campaignId", "leadId");

-- CreateIndex
CREATE INDEX "WhatsappCampaignItem_campaignId_status_idx" ON "public"."WhatsappCampaignItem"("campaignId", "status");

-- CreateIndex
CREATE INDEX "WhatsappCampaignItem_phone_idx" ON "public"."WhatsappCampaignItem"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "WhatsappCampaignItem_idempotencyKey_key" ON "public"."WhatsappCampaignItem"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "WhatsappOptOut_phone_key" ON "public"."WhatsappOptOut"("phone");

-- AddForeignKey
ALTER TABLE "public"."WhatsappCampaignItem" ADD CONSTRAINT "WhatsappCampaignItem_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "public"."WhatsappCampaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WhatsappCampaignItem" ADD CONSTRAINT "WhatsappCampaignItem_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "public"."Lead"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
