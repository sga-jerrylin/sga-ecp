/*
  Warnings:

  - You are about to drop the column `defaultCurrency` on the `AgentProfile` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `AgentProfile` table. All the data in the column will be lost.
  - Added the required column `nameCn` to the `AgentProfile` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "AgentProfile" DROP COLUMN "defaultCurrency",
DROP COLUMN "name",
ADD COLUMN     "department" TEXT,
ADD COLUMN     "nameCn" TEXT NOT NULL,
ADD COLUMN     "nameEn" TEXT;
