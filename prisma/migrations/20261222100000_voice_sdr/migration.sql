-- CreateTable
CREATE TABLE "public"."VoiceCallCampaign" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "product" TEXT NOT NULL,
    "script" TEXT NOT NULL,
    "dailyCapPerLine" INTEGER NOT NULL DEFAULT 40,
    "segment" JSONB,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VoiceCallCampaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VoiceCallItem" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "skipReason" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3),
    "ranking" TEXT,
    "transcript" TEXT,
    "recordingUrl" TEXT,
    "nextStep" TEXT,
    "calledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoiceCallItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VoiceCallOptOut" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "reason" TEXT NOT NULL DEFAULT 'requested',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoiceCallOptOut_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VoiceCallCampaign_status_createdAt_idx" ON "public"."VoiceCallCampaign"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "VoiceCallItem_campaignId_leadId_key" ON "public"."VoiceCallItem"("campaignId", "leadId");

-- CreateIndex
CREATE INDEX "VoiceCallItem_campaignId_status_idx" ON "public"."VoiceCallItem"("campaignId", "status");

-- CreateIndex
CREATE INDEX "VoiceCallItem_phone_idx" ON "public"."VoiceCallItem"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "VoiceCallOptOut_phone_key" ON "public"."VoiceCallOptOut"("phone");

-- AddForeignKey
ALTER TABLE "public"."VoiceCallItem" ADD CONSTRAINT "VoiceCallItem_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "public"."VoiceCallCampaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VoiceCallItem" ADD CONSTRAINT "VoiceCallItem_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "public"."Lead"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
