# 财务模块 API

## 认证

所有请求需要以下 Headers：
```
Authorization: Bearer <token>
x-agent-tenant-id: <agent-id>
x-agent-role: <role>
```

---

# 收入管理

Base URL: `/finance/income`

## 1. 创建收入记录

**POST** `/finance/income`

### 请求示例

```bash
curl -X POST http://localhost:4000/finance/income \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "projectId": "proj_abc123",
    "sourceParty": "客户A公司",
    "memo": "项目首期款",
    "amount": 50000,
    "currency": "CNY",
    "receivedDate": "2025-01-15T10:00:00Z",
    "bankTransactionId": "TXN20250115001",
    "labels": ["首期款", "合同款"]
  }'
```

### 请求参数

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| projectId | string | ✅ | 项目 ID | "proj_abc123" |
| sourceParty | string | ✅ | 收入来源方 | "客户A公司" |
| memo | string | ❌ | 备注说明 | "项目首期款" |
| amount | number | ✅ | 金额（必须为正数） | 50000 |
| currency | string | ❌ | 货币代码（3位，默认 USD） | "CNY" |
| receivedDate | string | ✅ | 收款日期（ISO 8601） | "2025-01-15T10:00:00Z" |
| fxRate | number | ❌ | 汇率 | 6.8 |
| bankTransactionId | string | ❌ | 银行交易 ID | "TXN20250115001" |
| equityTemplateId | string | ❌ | 权益模板 ID | "equity_001" |
| allocationStrategyId | string | ❌ | 分配策略 ID | "alloc_001" |
| labels | string[] | ❌ | 标签数组 | ["首期款"] |
| attachments | string[] | ❌ | 附件 ID 数组 | ["file_001"] |

### 响应示例

```json
{
  "id": "income_clxxx123",
  "agentId": "agent-123",
  "projectId": "proj_abc123",
  "sourceParty": "客户A公司",
  "memo": "项目首期款",
  "amount": 50000,
  "currency": "CNY",
  "receivedDate": "2025-01-15T10:00:00.000Z",
  "bankTransactionId": "TXN20250115001",
  "labels": ["首期款", "合同款"],
  "createdAt": "2025-01-15T10:30:00.000Z",
  "updatedAt": "2025-01-15T10:30:00.000Z"
}
```

---

## 2. 查询收入列表

**GET** `/finance/income`

### 请求示例

```bash
# 查询所有收入
curl -X GET "http://localhost:4000/finance/income" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 查询特定项目的收入
curl -X GET "http://localhost:4000/finance/income?projectId=proj_abc123" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

### Query 参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| projectId | string | ❌ | 项目 ID 筛选 |

### 响应示例

```json
{
  "items": [
    {
      "id": "income_001",
      "projectId": "proj_abc123",
      "sourceParty": "客户A公司",
      "amount": 50000,
      "currency": "CNY",
      "receivedDate": "2025-01-15T10:00:00.000Z",
      "memo": "项目首期款"
    },
    {
      "id": "income_002",
      "projectId": "proj_abc123",
      "sourceParty": "客户A公司",
      "amount": 30000,
      "currency": "CNY",
      "receivedDate": "2025-01-20T10:00:00.000Z",
      "memo": "项目二期款"
    }
  ]
}
```

---

# 支出管理

Base URL: `/finance/expense`

## 1. 创建支出记录

**POST** `/finance/expense`

### 请求示例

```bash
curl -X POST http://localhost:4000/finance/expense \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "projectId": "proj_abc123",
    "supplier": "云服务供应商",
    "memo": "服务器租赁费用",
    "amount": 5000,
    "currency": "CNY",
    "expenseDate": "2025-01-15T10:00:00Z",
    "paymentMethod": "银行转账",
    "invoiceId": "INV20250115001",
    "taxAmount": 450,
    "taxRate": 0.09,
    "labels": ["服务器", "基础设施"]
  }'
```

### 请求参数

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| projectId | string | ✅ | 项目 ID | "proj_abc123" |
| supplier | string | ✅ | 供应商名称 | "云服务供应商" |
| memo | string | ❌ | 备注说明 | "服务器租赁费用" |
| amount | number | ✅ | 金额（必须为正数） | 5000 |
| currency | string | ❌ | 货币代码（3位，默认 USD） | "CNY" |
| expenseDate | string | ✅ | 支出日期（ISO 8601） | "2025-01-15T10:00:00Z" |
| paymentMethod | string | ❌ | 支付方式 | "银行转账" |
| invoiceId | string | ❌ | 发票 ID | "INV20250115001" |
| taxAmount | number | ❌ | 税额（非负数） | 450 |
| taxRate | number | ❌ | 税率（0-1之间） | 0.09 |
| equityTemplateId | string | ❌ | 权益模板 ID | "equity_001" |
| allocationStrategyId | string | ❌ | 分配策略 ID | "alloc_001" |
| labels | string[] | ❌ | 标签数组 | ["服务器"] |
| attachments | string[] | ❌ | 附件 ID 数组 | ["file_001"] |

### 响应示例

```json
{
  "id": "expense_clxxx123",
  "agentId": "agent-123",
  "projectId": "proj_abc123",
  "supplier": "云服务供应商",
  "memo": "服务器租赁费用",
  "amount": 5000,
  "currency": "CNY",
  "expenseDate": "2025-01-15T10:00:00.000Z",
  "paymentMethod": "银行转账",
  "invoiceId": "INV20250115001",
  "taxAmount": 450,
  "taxRate": 0.09,
  "labels": ["服务器", "基础设施"],
  "createdAt": "2025-01-15T10:30:00.000Z",
  "updatedAt": "2025-01-15T10:30:00.000Z"
}
```

---

## 2. 查询支出列表

**GET** `/finance/expense`

### 请求示例

```bash
# 查询所有支出
curl -X GET "http://localhost:4000/finance/expense" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 查询特定项目的支出
curl -X GET "http://localhost:4000/finance/expense?projectId=proj_abc123" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

### Query 参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| projectId | string | ❌ | 项目 ID 筛选 |

### 响应示例

```json
{
  "items": [
    {
      "id": "expense_001",
      "projectId": "proj_abc123",
      "supplier": "云服务供应商",
      "amount": 5000,
      "currency": "CNY",
      "expenseDate": "2025-01-15T10:00:00.000Z",
      "memo": "服务器租赁费用",
      "taxAmount": 450
    },
    {
      "id": "expense_002",
      "projectId": "proj_abc123",
      "supplier": "办公用品商店",
      "amount": 1200,
      "currency": "CNY",
      "expenseDate": "2025-01-16T10:00:00.000Z",
      "memo": "办公用品采购"
    }
  ]
}
```

---

# 其他财务模块

## 凭证管理
Base URL: `/finance/vouchers`

## 分配规则
Base URL: `/finance/allocation`

## 权益管理
Base URL: `/finance/equity`

详细 API 文档待补充。

