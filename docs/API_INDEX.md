# ECP Agent-First ERP - API 完整索引

## 基础信息

**Base URL**: `http://localhost:4000`

**认证方式**: 所有请求需要以下 Headers（除了 Agent 注册接口）

```
Authorization: Bearer <token>
x-agent-tenant-id: <agent-id>
x-agent-role: <role>
```

---

## API 模块导航

| 模块 | 文档 | 说明 |
|------|------|------|
| 系统管理 | [API_SYSTEM.md](./API_SYSTEM.md) | Agent 注册、查询 |
| 财务管理 | [API_FINANCE.md](./API_FINANCE.md) | 收入、支出、凭证、分配、权益 |
| CRM | [API_CRM.md](./API_CRM.md) | 客户、商机、阶段、互动、文档 |
| 项目管理 | [API_PROJECT.md](./API_PROJECT.md) | 项目、合同、任务、调度、通知 |
| TODO 系统 | [TODO_API_REFERENCE.md](./TODO_API_REFERENCE.md) | AI 驱动的每日任务管理 |

---

## 快速参考 - 所有端点

### 系统管理 (`/system/agents`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/system/agents` | 注册 Agent |
| GET | `/system/agents` | 查询 Agent 列表 |

### 财务管理

#### 收入 (`/finance/income`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/finance/income` | 创建收入记录 |
| GET | `/finance/income` | 查询收入列表 |

#### 支出 (`/finance/expense`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/finance/expense` | 创建支出记录 |
| GET | `/finance/expense` | 查询支出列表 |

#### 凭证 (`/finance/vouchers`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/finance/vouchers` | 创建凭证 |
| GET | `/finance/vouchers` | 查询凭证列表 |

#### 分配规则 (`/finance/allocation`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/finance/allocation` | 创建分配规则 |
| GET | `/finance/allocation` | 查询分配规则 |

#### 权益管理 (`/finance/equity`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/finance/equity` | 创建权益模板 |
| GET | `/finance/equity` | 查询权益列表 |

### CRM

#### 客户 (`/crm/customers`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/crm/customers` | 创建客户 |
| GET | `/crm/customers` | 查询客户列表 |
| PATCH | `/crm/customers/:id` | 更新客户信息 |

#### 商机 (`/crm/opportunities`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/crm/opportunities` | 创建商机 |
| GET | `/crm/opportunities` | 查询商机列表 |
| PATCH | `/crm/opportunities/:id` | 更新商机 |

#### 销售阶段 (`/crm/stages`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/crm/stages` | 创建销售阶段 |
| GET | `/crm/stages` | 查询阶段列表 |

#### 客户互动 (`/crm/interactions`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/crm/interactions` | 创建互动记录 |
| GET | `/crm/interactions` | 查询互动记录 |

#### CRM 文档 (`/crm/documents`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/crm/documents` | 上传文档 |
| GET | `/crm/documents` | 查询文档列表 |

### 项目管理

#### 项目 (`/projects`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/projects` | 创建项目 |
| GET | `/projects` | 查询项目列表 |
| GET | `/projects/:id` | 获取项目详情 |
| PATCH | `/projects/:id` | 更新项目 |
| POST | `/projects/:id/transition` | 项目状态转换 |

#### 合同 (`/projects/contracts`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/projects/contracts` | 创建合同 |
| GET | `/projects/contracts` | 查询合同列表 |
| PATCH | `/projects/contracts/:id` | 更新合同 |

#### 任务 (`/projects/tasks`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/projects/tasks` | 创建任务 |
| GET | `/projects/tasks` | 查询任务列表 |
| PATCH | `/projects/tasks/:id` | 更新任务 |

#### 任务调度 (`/projects/scheduler`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/projects/scheduler` | 创建调度规则 |
| GET | `/projects/scheduler` | 查询调度规则 |

#### 项目通知 (`/projects/notifications`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/projects/notifications` | 创建通知 |
| GET | `/projects/notifications` | 查询通知列表 |

#### 项目文档 (`/projects/documents`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/projects/documents` | 上传文档 |
| GET | `/projects/documents` | 查询文档列表 |

#### 项目财务 (`/projects/finance`)

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/projects/finance/:projectId` | 查询项目财务数据 |

#### 项目报表 (`/projects/reports`)

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/projects/reports/:projectId` | 获取项目报表 |

#### 变更历史 (`/projects/history`)

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/projects/history/:projectId` | 查询项目变更历史 |

### TODO 系统 (`/todos`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/todos` | 创建 TODO |
| GET | `/todos/date/:date` | 获取特定日期的 TODO |
| GET | `/todos` | 查询 TODO 列表（高级筛选） |
| PATCH | `/todos/:id` | 更新 TODO |
| POST | `/todos/batch-update` | 批量更新 TODO |
| DELETE | `/todos/:id` | 删除 TODO |
| POST | `/todos/generate/today` | 手动触发生成今日 TODO |
| POST | `/todos/notify/today` | 手动发送今日 TODO 通知 |
| GET | `/todos/context/preview` | 预览上下文数据（调试用） |

### 报表 (`/reports`)

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/reports/financial` | 财务报表 |
| GET | `/reports/project` | 项目报表 |

### 文件管理 (`/files`)

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/files` | 上传文件 |
| GET | `/files` | 查询文件列表 |
| GET | `/files/:id` | 获取文件详情 |

---

## 通用响应格式

### 成功响应

#### 单个资源

```json
{
  "id": "resource_id",
  "field1": "value1",
  "field2": "value2",
  "createdAt": "2025-01-15T10:00:00.000Z",
  "updatedAt": "2025-01-15T10:00:00.000Z"
}
```

#### 资源列表

```json
{
  "items": [
    {
      "id": "resource_1",
      "field1": "value1"
    },
    {
      "id": "resource_2",
      "field1": "value2"
    }
  ],
  "count": 2
}
```

### 错误响应

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validation error: field is required"
}
```

### 常见状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 204 | 删除成功（无响应体） |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

---

## 使用示例

### 完整工作流程示例

```bash
# 1. 注册 Agent
curl -X POST http://localhost:4000/system/agents \
  -H "Content-Type: application/json" \
  -d '{"name": "张三", "role": "项目经理", "defaultCurrency": "CNY"}'

# 2. 创建客户
curl -X POST http://localhost:4000/crm/customers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{"customerName": "ABC公司", "primaryEmail": "contact@abc.com"}'

# 3. 创建项目
curl -X POST http://localhost:4000/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{"name": "CRM系统开发", "projectType": "DELIVERY", "budgetAmount": 500000}'

# 4. 记录收入
curl -X POST http://localhost:4000/finance/income \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{"projectId": "proj_123", "sourceParty": "ABC公司", "amount": 100000, "receivedDate": "2025-01-15T10:00:00Z"}'

# 5. 生成今日 TODO
curl -X POST http://localhost:4000/todos/generate/today \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 6. 查看今日 TODO
curl -X GET "http://localhost:4000/todos/date/2025-01-15" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

---

## 开发建议

1. **使用 Postman 或 HTTPie** 进行 API 测试
2. **查看详细文档** 了解每个端点的完整参数说明
3. **启用日志** 开发模式下查看详细的请求/响应日志
4. **使用 Prisma Studio** 查看和管理数据库数据

---

## 更新日志

### v0.2.0 (2025-01-15)
- ✅ 新增 TODO 系统
- ✅ Dify AI 集成
- ✅ 企业微信通知
- ✅ 定时任务调度

### v0.1.0 (2025-01-01)
- ✅ 基础系统架构
- ✅ 财务管理模块
- ✅ CRM 模块
- ✅ 项目管理模块

