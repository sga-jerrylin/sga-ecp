# CRM 模块 API

## 认证

所有请求需要以下 Headers：
```
Authorization: Bearer <token>
x-agent-tenant-id: <agent-id>
x-agent-role: <role>
```

---

# 客户管理

Base URL: `/crm/customers`

## 1. 创建客户

**POST** `/crm/customers`

### 请求示例

```bash
curl -X POST http://localhost:4000/crm/customers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "customerName": "张三",
    "companyName": "ABC科技有限公司",
    "primaryContact": "张三",
    "primaryEmail": "zhangsan@abc.com",
    "primaryPhone": "13800138000",
    "jobTitle": "技术总监",
    "industry": "互联网",
    "source": "线上推广",
    "status": "潜在客户",
    "tags": ["企业客户", "技术型"],
    "notes": "对我们的产品很感兴趣",
    "addressLine": "朝阳区建国路88号",
    "city": "北京",
    "state": "北京市",
    "country": "中国",
    "postalCode": "100000"
  }'
```

### 请求参数

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| customerName | string | ✅ | 客户姓名 | "张三" |
| companyName | string | ❌ | 公司名称 | "ABC科技有限公司" |
| primaryContact | string | ❌ | 主要联系人 | "张三" |
| primaryEmail | string | ❌ | 主要邮箱（需符合邮箱格式） | "zhangsan@abc.com" |
| primaryPhone | string | ❌ | 主要电话 | "13800138000" |
| jobTitle | string | ❌ | 职位 | "技术总监" |
| industry | string | ❌ | 行业 | "互联网" |
| source | string | ❌ | 客户来源 | "线上推广" |
| status | string | ❌ | 客户状态 | "潜在客户" |
| tags | string[] | ❌ | 标签数组 | ["企业客户"] |
| notes | string | ❌ | 备注 | "对我们的产品很感兴趣" |
| addressLine | string | ❌ | 地址 | "朝阳区建国路88号" |
| city | string | ❌ | 城市 | "北京" |
| state | string | ❌ | 省/州 | "北京市" |
| country | string | ❌ | 国家 | "中国" |
| postalCode | string | ❌ | 邮编 | "100000" |

### 响应示例

```json
{
  "id": "customer_clxxx123",
  "agentId": "agent-123",
  "customerName": "张三",
  "companyName": "ABC科技有限公司",
  "primaryContact": "张三",
  "primaryEmail": "zhangsan@abc.com",
  "primaryPhone": "13800138000",
  "jobTitle": "技术总监",
  "industry": "互联网",
  "source": "线上推广",
  "status": "潜在客户",
  "tags": ["企业客户", "技术型"],
  "notes": "对我们的产品很感兴趣",
  "addressLine": "朝阳区建国路88号",
  "city": "北京",
  "state": "北京市",
  "country": "中国",
  "postalCode": "100000",
  "createdAt": "2025-01-15T10:00:00.000Z",
  "updatedAt": "2025-01-15T10:00:00.000Z"
}
```

---

## 2. 查询客户列表

**GET** `/crm/customers`

### 请求示例

```bash
# 查询所有客户
curl -X GET "http://localhost:4000/crm/customers" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 按状态筛选
curl -X GET "http://localhost:4000/crm/customers?status=潜在客户" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 搜索客户
curl -X GET "http://localhost:4000/crm/customers?search=张三" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

### Query 参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | ❌ | 客户状态筛选 |
| search | string | ❌ | 搜索关键词（匹配姓名、公司名） |

### 响应示例

```json
{
  "items": [
    {
      "id": "customer_001",
      "customerName": "张三",
      "companyName": "ABC科技有限公司",
      "primaryEmail": "zhangsan@abc.com",
      "primaryPhone": "13800138000",
      "status": "潜在客户",
      "tags": ["企业客户", "技术型"],
      "createdAt": "2025-01-15T10:00:00.000Z"
    },
    {
      "id": "customer_002",
      "customerName": "李四",
      "companyName": "XYZ集团",
      "primaryEmail": "lisi@xyz.com",
      "primaryPhone": "13900139000",
      "status": "正式客户",
      "tags": ["大客户"],
      "createdAt": "2025-01-14T09:00:00.000Z"
    }
  ]
}
```

---

## 3. 更新客户信息

**PATCH** `/crm/customers/:id`

### 请求示例

```bash
curl -X PATCH http://localhost:4000/crm/customers/customer_clxxx123 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "status": "正式客户",
    "notes": "已签约，成为正式客户",
    "tags": ["企业客户", "技术型", "已签约"]
  }'
```

### 请求参数

所有字段都是可选的，只需提供要更新的字段。参数同创建客户接口。

### 响应示例

```json
{
  "id": "customer_clxxx123",
  "customerName": "张三",
  "companyName": "ABC科技有限公司",
  "status": "正式客户",
  "notes": "已签约，成为正式客户",
  "tags": ["企业客户", "技术型", "已签约"],
  "updatedAt": "2025-01-15T14:30:00.000Z"
}
```

---

# 商机管理

Base URL: `/crm/opportunities`

## 1. 创建商机

**POST** `/crm/opportunities`

### 请求示例

```bash
curl -X POST http://localhost:4000/crm/opportunities \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "customerId": "customer_001",
    "opportunityName": "ERP系统采购项目",
    "stageId": "stage_001",
    "expectedValue": 500000,
    "currency": "CNY",
    "probability": 0.6,
    "expectedCloseDate": "2025-03-31T00:00:00Z",
    "description": "客户计划采购一套完整的ERP系统"
  }'
```

## 2. 查询商机列表

**GET** `/crm/opportunities`

## 3. 更新商机

**PATCH** `/crm/opportunities/:id`

详细 API 文档待补充。

---

# 销售阶段管理

Base URL: `/crm/stages`

## 1. 创建销售阶段

**POST** `/crm/stages`

## 2. 查询销售阶段列表

**GET** `/crm/stages`

详细 API 文档待补充。

---

# 客户互动记录

Base URL: `/crm/interactions`

## 1. 创建互动记录

**POST** `/crm/interactions`

### 请求示例

```bash
curl -X POST http://localhost:4000/crm/interactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "customerId": "customer_001",
    "interactionType": "电话沟通",
    "subject": "产品演示预约",
    "notes": "客户对产品很感兴趣，约定下周三进行产品演示",
    "interactionDate": "2025-01-15T14:00:00Z"
  }'
```

## 2. 查询互动记录

**GET** `/crm/interactions`

详细 API 文档待补充。

---

# CRM 文档管理

Base URL: `/crm/documents`

## 1. 上传文档

**POST** `/crm/documents`

## 2. 查询文档列表

**GET** `/crm/documents`

详细 API 文档待补充。

