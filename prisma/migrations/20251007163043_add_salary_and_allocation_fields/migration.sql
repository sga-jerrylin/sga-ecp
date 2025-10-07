-- AlterTable
ALTER TABLE "FinanceExpense" ADD COLUMN     "allocationMethod" TEXT,
ADD COLUMN     "allocationNote" TEXT,
ADD COLUMN     "allocationRatio" DECIMAL(5,4);
