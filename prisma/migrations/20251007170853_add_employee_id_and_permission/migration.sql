/*
  Warnings:

  - A unique constraint covering the columns `[employeeId]` on the table `AgentProfile` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `employeeId` to the `AgentProfile` table without a default value. This is not possible if the table is not empty.

*/

-- Step 1: 添加字段（允许为空）
ALTER TABLE "AgentProfile" ADD COLUMN "employeeId" TEXT;
ALTER TABLE "AgentProfile" ADD COLUMN "permissionLevel" TEXT NOT NULL DEFAULT 'user';

-- Step 2: 为现有数据生成工号（使用 id 的后8位）
UPDATE "AgentProfile" SET "employeeId" = 'EMP' || SUBSTRING(id, LENGTH(id) - 7, 8) WHERE "employeeId" IS NULL;

-- Step 3: 设置字段为必填
ALTER TABLE "AgentProfile" ALTER COLUMN "employeeId" SET NOT NULL;

-- Step 4: 创建唯一索引
CREATE UNIQUE INDEX "AgentProfile_employeeId_key" ON "AgentProfile"("employeeId");
