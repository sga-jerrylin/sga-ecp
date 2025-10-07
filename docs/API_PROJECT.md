# 项目管理模块 API

## 认证

所有请求需要以下 Headers：
```
Authorization: Bearer <token>
x-agent-tenant-id: <agent-id>
x-agent-role: <role>
```

---

# 项目管理

Base URL: `/projects`

## 1. 创建项目

**POST** `/projects`

### 请求示例

```bash
curl -X POST http://localhost:4000/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "name": "客户管理系统开发",
    "projectType": "DELIVERY",
    "customerId": "customer_001",
    "status": "INITIATED",
    "startDate": "2025-01-20T00:00:00Z",
    "plannedEndDate": "2025-06-30T00:00:00Z",
    "managerAgentId": "agent-123",
    "budgetAmount": 500000,
    "currency": "CNY",
    "description": "为客户开发一套完整的CRM系统",
    "customFields": [
      {"key": "priority", "value": "high"},
      {"key": "department", "value": "研发部"}
    ]
  }'
```

### 请求参数

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| name | string | ✅ | 项目名称 | "客户管理系统开发" |
| projectType | string | ❌ | 项目类型（默认 DELIVERY） | "DELIVERY" |
| customerId | string | ❌ | 客户 ID | "customer_001" |
| contractId | string | ❌ | 合同 ID | "contract_001" |
| status | string | ❌ | 项目状态（默认 DRAFT） | "INITIATED" |
| currentPhase | string | ❌ | 当前阶段 | "需求分析" |
| startDate | string | ❌ | 开始日期（ISO 8601） | "2025-01-20T00:00:00Z" |
| plannedEndDate | string | ❌ | 计划结束日期（ISO 8601） | "2025-06-30T00:00:00Z" |
| actualEndDate | string | ❌ | 实际结束日期（ISO 8601） | "2025-06-25T00:00:00Z" |
| managerAgentId | string | ❌ | 项目经理 Agent ID | "agent-123" |
| budgetAmount | number | ❌ | 预算金额（非负数） | 500000 |
| currency | string | ❌ | 货币代码（3位，默认 USD） | "CNY" |
| description | string | ❌ | 项目描述 | "为客户开发..." |
| customFields | object[] | ❌ | 自定义字段数组 | [{"key": "priority", "value": "high"}] |

### 项目类型枚举

| 值 | 说明 |
|------|------|
| PRE_SALES | 售前项目 |
| DELIVERY | 交付项目 |
| IMPLEMENTATION | 实施项目 |
| RND | 研发项目 |
| MAINTENANCE | 维护项目 |

### 项目状态枚举

| 值 | 说明 |
|------|------|
| DRAFT | 草稿 |
| INITIATED | 已启动 |
| PLANNING | 计划中 |
| EXECUTING | 执行中 |
| MONITORING | 监控中 |
| CLOSING | 收尾中 |
| COMPLETED | 已完成 |
| ON_HOLD | 暂停 |
| CANCELLED | 已取消 |
| ARCHIVED | 已归档 |

### 响应示例

```json
{
  "id": "proj_clxxx123",
  "agentId": "agent-123",
  "name": "客户管理系统开发",
  "projectType": "DELIVERY",
  "customerId": "customer_001",
  "status": "INITIATED",
  "currentPhase": null,
  "startDate": "2025-01-20T00:00:00.000Z",
  "plannedEndDate": "2025-06-30T00:00:00.000Z",
  "actualEndDate": null,
  "managerAgentId": "agent-123",
  "budgetAmount": 500000,
  "currency": "CNY",
  "description": "为客户开发一套完整的CRM系统",
  "customFields": [
    {"key": "priority", "value": "high"},
    {"key": "department", "value": "研发部"}
  ],
  "createdAt": "2025-01-15T10:00:00.000Z",
  "updatedAt": "2025-01-15T10:00:00.000Z"
}
```

---

## 2. 查询项目列表

**GET** `/projects`

### 请求示例

```bash
# 查询所有项目
curl -X GET "http://localhost:4000/projects" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 按状态筛选
curl -X GET "http://localhost:4000/projects?status=EXECUTING" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 按项目类型筛选
curl -X GET "http://localhost:4000/projects?projectType=DELIVERY" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 按项目经理筛选
curl -X GET "http://localhost:4000/projects?managerAgentId=agent-123" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 关键词搜索
curl -X GET "http://localhost:4000/projects?keyword=CRM" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 日期范围筛选
curl -X GET "http://localhost:4000/projects?from=2025-01-01T00:00:00Z&to=2025-12-31T23:59:59Z" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

### Query 参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | ❌ | 项目状态筛选 |
| projectType | string | ❌ | 项目类型筛选 |
| managerAgentId | string | ❌ | 项目经理 ID 筛选 |
| customerId | string | ❌ | 客户 ID 筛选 |
| keyword | string | ❌ | 关键词搜索（匹配项目名称、描述） |
| from | string | ❌ | 开始日期（ISO 8601） |
| to | string | ❌ | 结束日期（ISO 8601） |

### 响应示例

```json
{
  "items": [
    {
      "id": "proj_001",
      "name": "客户管理系统开发",
      "projectType": "DELIVERY",
      "status": "EXECUTING",
      "startDate": "2025-01-20T00:00:00.000Z",
      "plannedEndDate": "2025-06-30T00:00:00.000Z",
      "budgetAmount": 500000,
      "currency": "CNY",
      "managerAgentId": "agent-123"
    },
    {
      "id": "proj_002",
      "name": "移动应用开发",
      "projectType": "DELIVERY",
      "status": "PLANNING",
      "startDate": "2025-02-01T00:00:00.000Z",
      "plannedEndDate": "2025-08-31T00:00:00.000Z",
      "budgetAmount": 300000,
      "currency": "CNY",
      "managerAgentId": "agent-456"
    }
  ]
}
```

---

## 3. 获取项目详情

**GET** `/projects/:id`

### 请求示例

```bash
curl -X GET "http://localhost:4000/projects/proj_clxxx123" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

### 响应示例

```json
{
  "id": "proj_clxxx123",
  "name": "客户管理系统开发",
  "projectType": "DELIVERY",
  "status": "EXECUTING",
  "startDate": "2025-01-20T00:00:00.000Z",
  "plannedEndDate": "2025-06-30T00:00:00.000Z",
  "budgetAmount": 500000,
  "currency": "CNY",
  "description": "为客户开发一套完整的CRM系统",
  "customer": {
    "id": "customer_001",
    "customerName": "张三",
    "companyName": "ABC科技有限公司"
  },
  "manager": {
    "id": "agent-123",
    "name": "李经理",
    "role": "项目经理"
  },
  "customFields": [
    {"key": "priority", "value": "high"}
  ],
  "createdAt": "2025-01-15T10:00:00.000Z",
  "updatedAt": "2025-01-15T10:00:00.000Z"
}
```

---

## 4. 更新项目

**PATCH** `/projects/:id`

### 请求示例

```bash
curl -X PATCH http://localhost:4000/projects/proj_clxxx123 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "currentPhase": "开发阶段",
    "description": "项目进展顺利，已完成需求分析",
    "customFields": [
      {"key": "priority", "value": "high"},
      {"key": "progress", "value": "30%"}
    ]
  }'
```

### 请求参数

所有字段都是可选的，只需提供要更新的字段。参数同创建项目接口（除了 name 和 projectType 也可选）。

### 响应示例

```json
{
  "id": "proj_clxxx123",
  "name": "客户管理系统开发",
  "currentPhase": "开发阶段",
  "description": "项目进展顺利，已完成需求分析",
  "customFields": [
    {"key": "priority", "value": "high"},
    {"key": "progress", "value": "30%"}
  ],
  "updatedAt": "2025-01-15T14:30:00.000Z"
}
```

---

## 5. 项目状态转换

**POST** `/projects/:id/transition`

用于正式的项目状态转换，会记录转换历史。

### 请求示例

```bash
curl -X POST http://localhost:4000/projects/proj_clxxx123/transition \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "newStatus": "EXECUTING",
    "newPhase": "开发阶段",
    "reason": "需求分析已完成，进入开发阶段",
    "effectiveDate": "2025-01-20T00:00:00Z"
  }'
```

### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| newStatus | string | ✅ | 新状态（见状态枚举） |
| newPhase | string | ❌ | 新阶段名称 |
| reason | string | ❌ | 转换原因 |
| effectiveDate | string | ❌ | 生效日期（ISO 8601） |

### 响应示例

```json
{
  "id": "proj_clxxx123",
  "status": "EXECUTING",
  "currentPhase": "开发阶段",
  "updatedAt": "2025-01-20T00:00:00.000Z"
}
```

---

# 合同管理

Base URL: `/projects/contracts`

## 1. 创建合同

**POST** `/projects/contracts`

## 2. 查询合同列表

**GET** `/projects/contracts`

## 3. 更新合同

**PATCH** `/projects/contracts/:id`

详细 API 文档待补充。

---

# 任务管理

Base URL: `/projects/tasks`

## 1. 创建任务

**POST** `/projects/tasks`

## 2. 查询任务列表

**GET** `/projects/tasks`

## 3. 更新任务

**PATCH** `/projects/tasks/:id`

详细 API 文档待补充。

---

# 任务调度

Base URL: `/projects/scheduler`

详细 API 文档待补充。

---

# 项目通知

Base URL: `/projects/notifications`

详细 API 文档待补充。

---

# 项目文档

Base URL: `/projects/documents`

详细 API 文档待补充。

---

# 项目财务

Base URL: `/projects/finance`

详细 API 文档待补充。

---

# 项目报表

Base URL: `/projects/reports`

详细 API 文档待补充。

---

# 变更历史

Base URL: `/projects/history`

详细 API 文档待补充。

