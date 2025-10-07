# 系统管理模块 API

Base URL: `/system/agents`

## 认证

所有请求需要以下 Headers：
```
Authorization: Bearer <token>
x-agent-tenant-id: <agent-id>
x-agent-role: <role>
```

---

## 1. 注册 Agent

**POST** `/system/agents`

### 请求示例

```bash
curl -X POST http://localhost:4000/system/agents \
  -H "Content-Type: application/json" \
  -d '{
    "name": "张三",
    "role": "项目经理",
    "defaultCurrency": "CNY"
  }'
```

### 请求参数

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| name | string | ✅ | Agent 名称 | "张三" |
| role | string | ✅ | 角色 | "项目经理" |
| defaultCurrency | string | ❌ | 默认货币（3位代码，默认 USD） | "CNY" |

### 响应示例

```json
{
  "id": "agent_clxxx123",
  "name": "张三",
  "role": "项目经理",
  "defaultCurrency": "CNY",
  "status": "ACTIVE",
  "createdAt": "2025-01-15T10:00:00.000Z",
  "updatedAt": "2025-01-15T10:00:00.000Z"
}
```

---

## 2. 查询 Agent 列表

**GET** `/system/agents`

### 请求示例

```bash
# 查询所有活跃的 Agent
curl -X GET "http://localhost:4000/system/agents?status=ACTIVE"

# 查询所有状态的 Agent
curl -X GET "http://localhost:4000/system/agents?status=SUSPENDED"
```

### Query 参数

| 参数 | 类型 | 必填 | 说明 | 可选值 |
|------|------|------|------|--------|
| status | string | ❌ | Agent 状态（默认 ACTIVE） | ACTIVE, SUSPENDED, ARCHIVED |

### 响应示例

```json
{
  "items": [
    {
      "id": "agent_001",
      "name": "张三",
      "role": "项目经理",
      "defaultCurrency": "CNY",
      "status": "ACTIVE",
      "createdAt": "2025-01-15T10:00:00.000Z"
    },
    {
      "id": "agent_002",
      "name": "李四",
      "role": "开发工程师",
      "defaultCurrency": "USD",
      "status": "ACTIVE",
      "createdAt": "2025-01-14T09:00:00.000Z"
    }
  ]
}
```

---

## 状态说明

| 状态 | 说明 |
|------|------|
| ACTIVE | 活跃状态，可正常使用 |
| SUSPENDED | 暂停状态，暂时无法使用 |
| ARCHIVED | 归档状态，已停用 |

---

## 3. 批量导入系统初始化数据

**POST** `/system/initialize`

用于首次使用系统时批量导入期初数据（客户、项目、合同、财务等）。

### 请求示例

```bash
curl -X POST http://localhost:4000/system/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "agent": {
      "name": "张三",
      "role": "独立开发者",
      "defaultCurrency": "CNY"
    },
    "customers": [
      {
        "customerName": "ABC科技有限公司",
        "bossName": "王总",
        "bossPhone": "13900000001",
        "contactName": "李经理",
        "contactPhone": "13900000002",
        "primaryEmail": "contact@abc.com",
        "status": "正式客户"
      }
    ],
    "projects": [
      {
        "name": "客户管理系统开发",
        "projectType": "DELIVERY",
        "customerName": "ABC科技有限公司",
        "status": "EXECUTING",
        "startDate": "2024-06-01T00:00:00Z",
        "budgetAmount": 500000,
        "currency": "CNY"
      }
    ],
    "contracts": [
      {
        "projectName": "客户管理系统开发",
        "contractNo": "CT-2024-001",
        "totalAmount": 500000,
        "currency": "CNY",
        "signDate": "2024-06-01T00:00:00Z",
        "fullText": "甲方：ABC科技有限公司...",
        "summary": "开发CRM系统，总价50万元"
      }
    ],
    "income": [
      {
        "projectName": "客户管理系统开发",
        "sourceParty": "ABC科技有限公司",
        "amount": 200000,
        "currency": "CNY",
        "receivedDate": "2024-06-15T00:00:00Z",
        "memo": "项目首期款"
      }
    ],
    "expense": [
      {
        "projectName": "客户管理系统开发",
        "supplier": "阿里云",
        "amount": 5000,
        "currency": "CNY",
        "expenseDate": "2024-07-01T00:00:00Z",
        "memo": "服务器租赁费"
      }
    ],
    "cashBalance": {
      "amount": 195000,
      "currency": "CNY",
      "asOfDate": "2025-01-15T00:00:00Z"
    }
  }'
```

### 请求参数

#### agent（必填）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | ✅ | Agent 名称 |
| role | string | ✅ | 角色 |
| defaultCurrency | string | ❌ | 默认货币（默认 CNY） |

#### customers（可选）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| customerName | string | ✅ | 客户姓名 |
| companyName | string | ❌ | 公司名称 |
| bossName | string | ❌ | 老板姓名 |
| bossPhone | string | ❌ | 老板电话 |
| contactName | string | ❌ | 对接人姓名 |
| contactPhone | string | ❌ | 对接人电话 |
| primaryEmail | string | ❌ | 主要邮箱 |
| status | string | ❌ | 客户状态 |
| ... | ... | ... | 其他字段见客户 API |

#### projects（可选）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | ✅ | 项目名称 |
| projectType | string | ❌ | 项目类型 |
| customerName | string | ❌ | 客户名称（关联） |
| status | string | ❌ | 项目状态 |
| budgetAmount | number | ❌ | 预算金额 |
| ... | ... | ... | 其他字段见项目 API |

#### contracts（可选）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| projectName | string | ✅ | 项目名称（关联） |
| contractNo | string | ✅ | 合同编号 |
| totalAmount | number | ✅ | 合同总金额 |
| fullText | string | ❌ | 合同全文 |
| summary | string | ❌ | 合同总结 |
| ... | ... | ... | 其他字段见合同 API |

#### income/expense（可选）

财务数据数组，详见财务 API 文档。

#### cashBalance（可选）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| amount | number | ✅ | 期初现金余额 |
| currency | string | ❌ | 货币代码 |
| asOfDate | string | ✅ | 截止日期 |

### 响应示例

```json
{
  "success": true,
  "summary": {
    "agent": {
      "id": "agent_clxxx123",
      "name": "张三"
    },
    "created": {
      "customers": 1,
      "projects": 1,
      "contracts": 1,
      "milestones": 0,
      "tasks": 0,
      "income": 1,
      "expense": 1
    },
    "cashBalance": {
      "amount": 195000,
      "currency": "CNY"
    },
    "validation": {
      "totalIncome": 200000,
      "totalExpense": 5000,
      "calculatedBalance": 195000,
      "declaredBalance": 195000,
      "difference": 0
    }
  },
  "details": {
    "customers": [
      {"id": "customer_001", "name": "ABC科技有限公司"}
    ],
    "projects": [
      {"id": "proj_001", "name": "客户管理系统开发"}
    ],
    "contracts": [
      {"id": "contract_001", "contractNo": "CT-2024-001"}
    ]
  }
}
```

### 详细导入指南

完整的 Excel 模板和导入步骤请参考：[导入指南](./IMPORT_GUIDE.md)

