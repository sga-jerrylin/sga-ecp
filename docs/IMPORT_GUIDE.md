# ECP 系统批量导入指南

## 📋 概述

本指南帮助你通过 Excel 表格批量导入期初数据到 ECP 系统。

---

## 🚀 快速开始

### 步骤 1: 准备 Excel 文件

根据下面的模板准备 7 个 Excel 文件：
1. `customers.xlsx` - 客户数据
2. `projects.xlsx` - 项目数据
3. `contracts.xlsx` - 合同数据
4. `milestones.xlsx` - 里程碑数据
5. `tasks.xlsx` - 任务数据
6. `finance.xlsx` - 财务数据（收入+支出）
7. `cash_balance.xlsx` - 现金余额

### 步骤 2: 转换为 JSON

将 Excel 数据转换为 JSON 格式（可以使用在线工具或脚本）

### 步骤 3: 调用 API 导入

```bash
curl -X POST http://localhost:4000/system/initialize \
  -H "Content-Type: application/json" \
  -d @initial_data.json
```

---

## 📄 Excel 模板详细说明

### 1. 客户表 (`customers.xlsx`)

**工作表名**: `Customers`

| 列名 | 必填 | 类型 | 说明 | 示例 |
|------|------|------|------|------|
| customerName | ✅ | 文本 | 客户姓名 | 张三 |
| companyName | ❌ | 文本 | 公司名称 | ABC科技有限公司 |
| **bossName** | ❌ | 文本 | **老板姓名** | 王总 |
| **bossPhone** | ❌ | 文本 | **老板电话** | 13900000001 |
| **contactName** | ❌ | 文本 | **对接人姓名** | 李经理 |
| **contactPhone** | ❌ | 文本 | **对接人电话** | 13900000002 |
| primaryContact | ❌ | 文本 | 主要联系人 | 张三 |
| primaryEmail | ❌ | 邮箱 | 主要邮箱 | zhangsan@abc.com |
| primaryPhone | ❌ | 文本 | 主要电话 | 13800138000 |
| jobTitle | ❌ | 文本 | 职位 | 技术总监 |
| industry | ❌ | 文本 | 行业 | 互联网 |
| source | ❌ | 文本 | 客户来源 | 线上推广 |
| status | ❌ | 文本 | 客户状态 | 正式客户 |
| tags | ❌ | 文本 | 标签（逗号分隔） | 企业客户,技术型 |
| notes | ❌ | 文本 | 备注 | 对产品很感兴趣 |
| addressLine | ❌ | 文本 | 地址 | 朝阳区建国路88号 |
| city | ❌ | 文本 | 城市 | 北京 |
| state | ❌ | 文本 | 省/州 | 北京市 |
| country | ❌ | 文本 | 国家 | 中国 |
| postalCode | ❌ | 文本 | 邮编 | 100000 |

**示例数据**:

| customerName | companyName | bossName | bossPhone | contactName | contactPhone | primaryEmail | status | industry |
|--------------|-------------|----------|-----------|-------------|--------------|--------------|--------|----------|
| 张三 | ABC科技有限公司 | 王总 | 13900000001 | 李经理 | 13900000002 | zhangsan@abc.com | 正式客户 | 互联网 |
| 李四 | XYZ集团 | 刘董 | 13900000003 | 陈主管 | 13900000004 | lisi@xyz.com | 潜在客户 | 金融 |

---

### 2. 项目表 (`projects.xlsx`)

**工作表名**: `Projects`

| 列名 | 必填 | 类型 | 说明 | 示例 |
|------|------|------|------|------|
| name | ✅ | 文本 | 项目名称 | 客户管理系统开发 |
| projectType | ❌ | 枚举 | 项目类型 | DELIVERY |
| customerName | ❌ | 文本 | 客户名称（关联） | ABC科技有限公司 |
| status | ❌ | 枚举 | 项目状态 | EXECUTING |
| currentPhase | ❌ | 文本 | 当前阶段 | 开发阶段 |
| startDate | ❌ | 日期 | 开始日期 | 2024-06-01 |
| plannedEndDate | ❌ | 日期 | 计划结束日期 | 2025-06-30 |
| actualEndDate | ❌ | 日期 | 实际结束日期 | |
| budgetAmount | ❌ | 数字 | 预算金额 | 500000 |
| currency | ❌ | 文本 | 货币代码 | CNY |
| description | ❌ | 文本 | 项目描述 | 为客户开发CRM系统 |

**项目类型枚举**:
- `PRE_SALES` - 售前项目
- `DELIVERY` - 交付项目
- `IMPLEMENTATION` - 实施项目
- `RND` - 研发项目
- `MAINTENANCE` - 维护项目

**项目状态枚举**:
- `DRAFT` - 草稿
- `INITIATED` - 已启动
- `PLANNING` - 计划中
- `EXECUTING` - 执行中
- `MONITORING` - 监控中
- `CLOSING` - 收尾中
- `COMPLETED` - 已完成
- `ON_HOLD` - 暂停
- `CANCELLED` - 已取消
- `ARCHIVED` - 已归档

**示例数据**:

| name | projectType | customerName | status | startDate | plannedEndDate | budgetAmount | currency |
|------|-------------|--------------|--------|-----------|----------------|--------------|----------|
| 客户管理系统开发 | DELIVERY | ABC科技有限公司 | EXECUTING | 2024-06-01 | 2025-06-30 | 500000 | CNY |

---

### 3. 合同表 (`contracts.xlsx`)

**工作表名**: `Contracts`

| 列名 | 必填 | 类型 | 说明 | 示例 |
|------|------|------|------|------|
| projectName | ✅ | 文本 | 项目名称（关联） | 客户管理系统开发 |
| contractNo | ✅ | 文本 | 合同编号 | CT-2024-001 |
| totalAmount | ✅ | 数字 | 合同总金额 | 500000 |
| currency | ❌ | 文本 | 货币代码 | CNY |
| signDate | ❌ | 日期 | 签订日期 | 2024-06-01 |
| effectiveDate | ❌ | 日期 | 生效日期 | 2024-06-10 |
| expiryDate | ❌ | 日期 | 到期日期 | 2025-12-31 |
| **fullText** | ❌ | 长文本 | **合同全文** | 甲方：...乙方：... |
| **summary** | ❌ | 长文本 | **合同总结** | 本合同约定开发CRM系统... |
| status | ❌ | 枚举 | 合同状态 | ACTIVE |

**合同状态枚举**:
- `DRAFT` - 草稿
- `PENDING_APPROVAL` - 待审批
- `ACTIVE` - 生效中
- `COMPLETED` - 已完成
- `TERMINATED` - 已终止
- `EXPIRED` - 已过期

**示例数据**:

| projectName | contractNo | totalAmount | currency | signDate | fullText | summary | status |
|-------------|------------|-------------|----------|----------|----------|---------|--------|
| 客户管理系统开发 | CT-2024-001 | 500000 | CNY | 2024-06-01 | 甲方：ABC科技有限公司... | 开发CRM系统，总价50万元 | ACTIVE |

---

### 4. 里程碑表 (`milestones.xlsx`)

**工作表名**: `Milestones`

| 列名 | 必填 | 类型 | 说明 | 示例 |
|------|------|------|------|------|
| projectName | ✅ | 文本 | 项目名称（关联） | 客户管理系统开发 |
| contractNo | ❌ | 文本 | 合同编号（关联） | CT-2024-001 |
| name | ✅ | 文本 | 里程碑名称 | 需求确认 |
| dueDate | ❌ | 日期 | 截止日期 | 2024-07-01 |
| paymentDueDate | ❌ | 日期 | 付款截止日期 | 2024-07-10 |
| status | ❌ | 枚举 | 状态 | COMPLETED |
| deliverableDesc | ❌ | 文本 | 交付物描述 | 需求规格说明书 |

**里程碑状态枚举**:
- `PENDING` - 待开始
- `IN_PROGRESS` - 进行中
- `COMPLETED` - 已完成
- `DELAYED` - 延期
- `CANCELLED` - 已取消

**示例数据**:

| projectName | contractNo | name | dueDate | paymentDueDate | status | deliverableDesc |
|-------------|------------|------|---------|----------------|--------|-----------------|
| 客户管理系统开发 | CT-2024-001 | 需求确认 | 2024-07-01 | 2024-07-10 | COMPLETED | 需求规格说明书 |

---

### 5. 任务表 (`tasks.xlsx`)

**工作表名**: `Tasks`

| 列名 | 必填 | 类型 | 说明 | 示例 |
|------|------|------|------|------|
| projectName | ✅ | 文本 | 项目名称（关联） | 客户管理系统开发 |
| name | ✅ | 文本 | 任务名称 | 数据库设计 |
| description | ❌ | 文本 | 任务描述 | 设计数据库表结构 |
| status | ❌ | 枚举 | 任务状态 | COMPLETED |
| priority | ❌ | 枚举 | 优先级 | HIGH |
| dueDate | ❌ | 日期 | 截止日期 | 2024-07-15 |
| estimatedHours | ❌ | 数字 | 预计工时 | 16 |
| actualHours | ❌ | 数字 | 实际工时 | 18 |

**任务状态枚举**:
- `PENDING` - 待开始
- `IN_PROGRESS` - 进行中
- `BLOCKED` - 阻塞
- `COMPLETED` - 已完成
- `CANCELLED` - 已取消

**优先级枚举**:
- `LOW` - 低
- `MEDIUM` - 中
- `HIGH` - 高
- `URGENT` - 紧急

**示例数据**:

| projectName | name | description | status | priority | dueDate | estimatedHours | actualHours |
|-------------|------|-------------|--------|----------|---------|----------------|-------------|
| 客户管理系统开发 | 数据库设计 | 设计数据库表结构 | COMPLETED | HIGH | 2024-07-15 | 16 | 18 |

---

### 6. 财务表 (`finance.xlsx`)

**工作表名**: `Finance`

| 列名 | 必填 | 类型 | 说明 | 示例 |
|------|------|------|------|------|
| type | ✅ | 枚举 | 类型（income/expense） | income |
| projectName | ✅ | 文本 | 项目名称（关联） | 客户管理系统开发 |
| party | ✅ | 文本 | 收入来源方/支出供应商 | ABC科技有限公司 |
| amount | ✅ | 数字 | 金额 | 200000 |
| currency | ❌ | 文本 | 货币代码 | CNY |
| date | ✅ | 日期 | 收款/支出日期 | 2024-06-15 |
| memo | ❌ | 文本 | 备注 | 项目首期款 |
| paymentMethod | ❌ | 文本 | 支付方式（仅支出） | 银行转账 |
| invoiceId | ❌ | 文本 | 发票号（仅支出） | INV-2024-001 |
| taxAmount | ❌ | 数字 | 税额（仅支出） | 450 |
| taxRate | ❌ | 数字 | 税率（仅支出，0-1） | 0.09 |

**类型枚举**:
- `income` - 收入
- `expense` - 支出

**示例数据**:

| type | projectName | party | amount | currency | date | memo | paymentMethod | taxAmount |
|------|-------------|-------|--------|----------|------|------|---------------|-----------|
| income | 客户管理系统开发 | ABC科技有限公司 | 200000 | CNY | 2024-06-15 | 项目首期款 | | |
| expense | 客户管理系统开发 | 阿里云 | 5000 | CNY | 2024-07-01 | 服务器费 | 银行转账 | 450 |

---

### 7. 现金余额表 (`cash_balance.xlsx`)

**工作表名**: `CashBalance`

| 列名 | 必填 | 类型 | 说明 | 示例 |
|------|------|------|------|------|
| amount | ✅ | 数字 | 期初现金余额 | 195000 |
| currency | ❌ | 文本 | 货币代码 | CNY |
| asOfDate | ✅ | 日期 | 截止日期 | 2025-01-15 |
| memo | ❌ | 文本 | 备注 | 系统启用时的现金余额 |

**示例数据**:

| amount | currency | asOfDate | memo |
|--------|----------|----------|------|
| 195000 | CNY | 2025-01-15 | 系统启用时的现金余额 |

---

## 📝 JSON 格式示例

将 Excel 数据转换为以下 JSON 格式：

```json
{
  "agent": {
    "name": "张三",
    "role": "独立开发者",
    "defaultCurrency": "CNY"
  },
  "customers": [
    {
      "customerName": "张三",
      "companyName": "ABC科技有限公司",
      "bossName": "王总",
      "bossPhone": "13900000001",
      "contactName": "李经理",
      "contactPhone": "13900000002",
      "primaryEmail": "zhangsan@abc.com",
      "status": "正式客户",
      "industry": "互联网"
    }
  ],
  "projects": [...],
  "contracts": [...],
  "milestones": [...],
  "tasks": [...],
  "income": [...],
  "expense": [...],
  "cashBalance": {
    "amount": 195000,
    "currency": "CNY",
    "asOfDate": "2025-01-15T00:00:00Z"
  }
}
```

---

## ⚠️ 注意事项

### 1. 数据准备顺序
1. 先准备客户数据
2. 再准备项目数据（关联客户）
3. 然后准备合同数据（关联项目）
4. 接着准备里程碑和任务
5. 最后准备财务数据
6. 计算并填写期初现金余额

### 2. 日期格式
- Excel: `2024-06-01`
- JSON: `2024-06-01T00:00:00Z`

### 3. 金额格式
- 不要使用千分位分隔符
- 直接使用数字：`500000`

### 4. 标签处理
- Excel: `企业客户,技术型`
- JSON: `["企业客户", "技术型"]`

### 5. 长文本字段
- 合同全文和总结可以包含换行符
- 在 JSON 中使用 `\n` 表示换行

---

## 🔧 API 调用示例

```bash
curl -X POST http://localhost:4000/system/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "agent": {
      "name": "张三",
      "role": "独立开发者",
      "defaultCurrency": "CNY"
    },
    "customers": [...],
    "projects": [...],
    "contracts": [...],
    "income": [...],
    "expense": [...],
    "cashBalance": {
      "amount": 195000,
      "currency": "CNY",
      "asOfDate": "2025-01-15T00:00:00Z"
    }
  }'
```

---

## ✅ 成功响应示例

```json
{
  "success": true,
  "summary": {
    "agent": {
      "id": "agent_clxxx123",
      "name": "张三"
    },
    "created": {
      "customers": 2,
      "projects": 2,
      "contracts": 1,
      "milestones": 2,
      "tasks": 1,
      "income": 2,
      "expense": 2
    },
    "cashBalance": {
      "amount": 195000,
      "currency": "CNY"
    },
    "validation": {
      "totalIncome": 350000,
      "totalExpense": 6200,
      "calculatedBalance": 343800,
      "declaredBalance": 195000,
      "difference": 148800,
      "warning": "现金余额差异 148800 CNY，可能是未记录的费用或收入"
    }
  }
}
```

---

## 📧 需要帮助？

准备好 Excel 文件后，发给技术人员帮你导入！

