-- CreateEnum
CREATE TYPE "AgentStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE', 'OFF_BALANCE');

-- CreateEnum
CREATE TYPE "LedgerStatus" AS ENUM ('DRAFT', 'POSTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "VoucherStatus" AS ENUM ('DRAFT', 'CONFIRMED', 'VOID');

-- CreateEnum
CREATE TYPE "AllocationStrategy" AS ENUM ('FIXED_RATIO', 'REVENUE_RATIO', 'CUSTOM_FORMULA');

-- CreateEnum
CREATE TYPE "EquityEntityType" AS ENUM ('PERSON', 'COMPANY', 'AGENT');

-- CreateEnum
CREATE TYPE "SettlementStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED');

-- CreateEnum
CREATE TYPE "LedgerRecordType" AS ENUM ('INCOME', 'EXPENSE', 'ALLOCATION', 'EQUITY', 'ADJUSTMENT');

-- CreateTable
CREATE TABLE "AgentProfile" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" "AgentStatus" NOT NULL DEFAULT 'ACTIVE',
    "defaultCurrency" TEXT NOT NULL DEFAULT 'USD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgentProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "clientName" TEXT,
    "status" "ProjectStatus" NOT NULL DEFAULT 'DRAFT',
    "plannedBudget" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "defaultEquityId" TEXT,
    "defaultAllocationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccountingChart" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "AccountType" NOT NULL,
    "description" TEXT,
    "parentId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccountingChart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinanceIncome" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "sourceParty" TEXT NOT NULL,
    "memo" TEXT,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "receivedDate" TIMESTAMP(3) NOT NULL,
    "fxRate" DECIMAL(18,6),
    "baseAmount" DECIMAL(18,2),
    "bankTransactionId" TEXT,
    "equityTemplateId" TEXT,
    "allocationStrategyId" TEXT,
    "status" "LedgerStatus" NOT NULL DEFAULT 'DRAFT',
    "ledgerEntryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinanceIncome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinanceExpense" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "supplier" TEXT NOT NULL,
    "memo" TEXT,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "expenseDate" TIMESTAMP(3) NOT NULL,
    "paymentMethod" TEXT,
    "invoiceId" TEXT,
    "taxAmount" DECIMAL(18,2),
    "taxRate" DECIMAL(5,4),
    "equityTemplateId" TEXT,
    "allocationStrategyId" TEXT,
    "status" "LedgerStatus" NOT NULL DEFAULT 'DRAFT',
    "ledgerEntryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinanceExpense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LedgerVoucher" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "status" "VoucherStatus" NOT NULL DEFAULT 'DRAFT',
    "issueDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "postedAt" TIMESTAMP(3),
    "voidAt" TIMESTAMP(3),
    "referenceType" TEXT,
    "referenceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LedgerVoucher_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VoucherLine" (
    "id" TEXT NOT NULL,
    "voucherId" TEXT NOT NULL,
    "lineNumber" INTEGER NOT NULL,
    "description" TEXT,
    "debitAmount" DECIMAL(18,2),
    "creditAmount" DECIMAL(18,2),
    "debitAccountId" TEXT,
    "creditAccountId" TEXT,
    "projectId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoucherLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AllocationRule" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "strategy" "AllocationStrategy" NOT NULL,
    "config" JSONB NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AllocationRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AllocationApplication" (
    "id" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "ledgerId" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "note" TEXT,
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AllocationApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquityEntity" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "EquityEntityType" NOT NULL,
    "contact" JSONB,
    "payoutAccount" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquityEntity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquityTemplate" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquityTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquityTemplateLine" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "equityEntityId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "shareRatio" DECIMAL(5,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EquityTemplateLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquitySettlement" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "ledgerEntryId" TEXT NOT NULL,
    "equityEntityId" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "SettlementStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquitySettlement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attachment" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "storagePath" TEXT NOT NULL,
    "checksum" TEXT,
    "tags" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Attachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttachmentLink" (
    "id" TEXT NOT NULL,
    "attachmentId" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AttachmentLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinanceLedgerWide" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "recordType" "LedgerRecordType" NOT NULL,
    "status" "LedgerStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdByAgent" TEXT NOT NULL,
    "modifiedByAgent" TEXT,
    "originRequestId" TEXT NOT NULL,
    "sessionId" TEXT,
    "policyScopeId" TEXT,
    "projectId" TEXT,
    "projectPhase" TEXT,
    "grossAmount" DECIMAL(18,2) NOT NULL,
    "netAmount" DECIMAL(18,2),
    "taxAmount" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "baseCurrency" TEXT NOT NULL DEFAULT 'USD',
    "fxRate" DECIMAL(18,6),
    "amountInBase" DECIMAL(18,2),
    "paymentMethod" TEXT,
    "bankTxnId" TEXT,
    "documentRef" TEXT,
    "allocationStrategy" TEXT,
    "allocationBatchId" TEXT,
    "allocationRatio" DECIMAL(5,4),
    "capexOpexFlag" TEXT,
    "debitAccountId" TEXT,
    "creditAccountId" TEXT,
    "voucherId" TEXT,
    "voucherStatus" "VoucherStatus",
    "voucherIssueDate" TIMESTAMP(3),
    "voucherLineNo" INTEGER,
    "equityTemplateId" TEXT,
    "equityHolderId" TEXT,
    "equityHolderRole" TEXT,
    "equityShareRatio" DECIMAL(5,4),
    "equityAmount" DECIMAL(18,2),
    "settlementStatus" "SettlementStatus",
    "payoutAccountId" TEXT,
    "attachmentIds" TEXT[],
    "contractId" TEXT,
    "invoiceId" TEXT,
    "supportingDocIds" TEXT[],
    "sourceSystem" TEXT,
    "importBatchId" TEXT,
    "labels" TEXT[],
    "customJson" JSONB,
    "complianceFlags" TEXT[],
    "revisionParentId" TEXT,
    "incomeId" TEXT,
    "expenseId" TEXT,

    CONSTRAINT "FinanceLedgerWide_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrmCustomer" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "companyName" TEXT,
    "primaryContact" TEXT,
    "primaryEmail" TEXT,
    "primaryPhone" TEXT,
    "jobTitle" TEXT,
    "industry" TEXT,
    "source" TEXT,
    "status" TEXT DEFAULT 'lead',
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "notes" TEXT,
    "addressLine" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT,
    "postalCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CrmCustomer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrmStageDefinition" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "defaultProbability" DECIMAL(5,4),
    "isWonStage" BOOLEAN NOT NULL DEFAULT false,
    "isLostStage" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CrmStageDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrmOpportunity" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "stageCode" TEXT NOT NULL,
    "stageEnteredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "stageDefinitionId" TEXT,
    "probability" DECIMAL(5,4),
    "estimatedAmount" DECIMAL(18,2),
    "estimatedCloseDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'active',
    "ownerAgentId" TEXT,
    "lastInteractionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CrmOpportunity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrmInteraction" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "opportunityId" TEXT,
    "customerId" TEXT,
    "interactionType" TEXT NOT NULL,
    "title" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3),
    "summary" TEXT,
    "transcript" TEXT,
    "attachments" TEXT[],
    "authorAgentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CrmInteraction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrmDocument" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "opportunityId" TEXT,
    "customerId" TEXT,
    "docType" TEXT NOT NULL,
    "title" TEXT,
    "fullText" TEXT,
    "summaryText" TEXT,
    "authorAgentId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "sourceFileUrl" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "CrmDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FinanceLedgerWide_incomeId_key" ON "FinanceLedgerWide"("incomeId");

-- CreateIndex
CREATE UNIQUE INDEX "FinanceLedgerWide_expenseId_key" ON "FinanceLedgerWide"("expenseId");
