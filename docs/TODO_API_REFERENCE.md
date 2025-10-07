# TODO 系统 API 完整参考

## 基础信息

**Base URL**: `http://localhost:4000`

**认证方式**: 所有请求需要以下 Headers

```
Authorization: Bearer <token>
x-agent-tenant-id: <agent-id>
x-agent-role: <role>
```

---

## API 端点列表

### 1. 创建 TODO

**POST** `/todos`

手动创建一个 TODO 项。

#### 请求示例

```bash
curl -X POST http://localhost:4000/todos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "todoDate": "2025-01-15",
    "title": "完成项目需求文档",
    "description": "整理客户需求，编写详细的需求规格说明书",
    "priority": "HIGH",
    "relatedProjectId": "proj_abc123",
    "relatedTaskId": "task_xyz789",
    "tags": ["urgent", "documentation"],
    "customData": {
      "estimatedHours": 4,
      "category": "documentation"
    }
  }'
```

#### 请求参数

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| todoDate | string | ✅ | TODO 日期 (YYYY-MM-DD) | "2025-01-15" |
| title | string | ✅ | TODO 标题 (1-200字符) | "完成项目需求文档" |
| description | string | ❌ | 详细描述 | "整理客户需求..." |
| priority | string | ❌ | 优先级 (LOW/MEDIUM/HIGH/URGENT) | "HIGH" |
| relatedProjectId | string | ❌ | 关联项目 ID | "proj_abc123" |
| relatedTaskId | string | ❌ | 关联任务 ID | "task_xyz789" |
| tags | string[] | ❌ | 标签数组 | ["urgent", "doc"] |
| customData | object | ❌ | 自定义数据 (JSON) | {...} |

#### 响应示例

```json
{
  "id": "todo_clxxx123",
  "agentId": "agent-123",
  "todoDate": "2025-01-15T00:00:00.000Z",
  "title": "完成项目需求文档",
  "description": "整理客户需求，编写详细的需求规格说明书",
  "priority": "HIGH",
  "status": "PENDING",
  "source": "MANUAL",
  "relatedProjectId": "proj_abc123",
  "relatedTaskId": "task_xyz789",
  "notificationSent": false,
  "notificationSentAt": null,
  "tags": ["urgent", "documentation"],
  "customData": {
    "estimatedHours": 4,
    "category": "documentation"
  },
  "completedAt": null,
  "createdAt": "2025-01-15T10:30:00.000Z",
  "updatedAt": "2025-01-15T10:30:00.000Z",
  "relatedProject": {
    "id": "proj_abc123",
    "name": "客户管理系统",
    "status": "ACTIVE"
  },
  "relatedTask": {
    "id": "task_xyz789",
    "name": "需求分析",
    "status": "IN_PROGRESS",
    "priority": "HIGH"
  }
}
```

---

### 2. 获取特定日期的 TODO 列表

**GET** `/todos/date/:date`

获取指定日期的所有 TODO。

#### 请求示例

```bash
curl -X GET "http://localhost:4000/todos/date/2025-01-15" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

#### URL 参数

| 参数 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| date | string | ✅ | 日期 (YYYY-MM-DD) | "2025-01-15" |

#### 响应示例

```json
{
  "items": [
    {
      "id": "todo_001",
      "title": "完成项目需求文档",
      "description": "整理客户需求...",
      "priority": "HIGH",
      "status": "PENDING",
      "todoDate": "2025-01-15T00:00:00.000Z",
      "source": "AUTO_GENERATED",
      "tags": ["ai-generated", "dify"],
      "customData": {
        "estimatedTime": 3,
        "reason": "项目即将进入开发阶段"
      },
      "relatedProject": {
        "id": "proj_abc",
        "name": "客户管理系统",
        "status": "ACTIVE"
      },
      "relatedTask": {
        "id": "task_xyz",
        "name": "需求分析",
        "status": "IN_PROGRESS",
        "priority": "HIGH"
      }
    },
    {
      "id": "todo_002",
      "title": "准备客户演示材料",
      "priority": "MEDIUM",
      "status": "PENDING",
      "todoDate": "2025-01-15T00:00:00.000Z",
      "source": "MANUAL"
    }
  ],
  "count": 2
}
```

---

### 3. 查询 TODO 列表（高级筛选）

**GET** `/todos`

支持多种筛选条件的 TODO 查询。

#### 请求示例

```bash
# 查询特定日期的 TODO
curl -X GET "http://localhost:4000/todos?todoDate=2025-01-15" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 查询日期范围内的 TODO
curl -X GET "http://localhost:4000/todos?dateFrom=2025-01-01&dateTo=2025-01-31" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 查询特定状态的 TODO
curl -X GET "http://localhost:4000/todos?status=PENDING&priority=HIGH" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 查询 AI 生成的 TODO
curl -X GET "http://localhost:4000/todos?source=AUTO_GENERATED" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

#### Query 参数

| 参数 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| todoDate | string | ❌ | 特定日期 (YYYY-MM-DD) | "2025-01-15" |
| dateFrom | string | ❌ | 开始日期 (YYYY-MM-DD) | "2025-01-01" |
| dateTo | string | ❌ | 结束日期 (YYYY-MM-DD) | "2025-01-31" |
| status | string | ❌ | 状态筛选 | "PENDING" |
| priority | string | ❌ | 优先级筛选 | "HIGH" |
| source | string | ❌ | 来源筛选 | "AUTO_GENERATED" |

**状态枚举值**: `PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `DEFERRED`

**优先级枚举值**: `LOW`, `MEDIUM`, `HIGH`, `URGENT`

**来源枚举值**: `AUTO_GENERATED`, `MANUAL`, `FROM_TASK`, `FROM_MILESTONE`

#### 响应示例

```json
{
  "items": [
    {
      "id": "todo_001",
      "title": "完成项目需求文档",
      "priority": "HIGH",
      "status": "PENDING",
      "todoDate": "2025-01-15T00:00:00.000Z",
      "source": "AUTO_GENERATED"
    },
    {
      "id": "todo_002",
      "title": "代码审查",
      "priority": "HIGH",
      "status": "IN_PROGRESS",
      "todoDate": "2025-01-14T00:00:00.000Z",
      "source": "MANUAL"
    }
  ],
  "count": 2
}
```

---

### 4. 更新 TODO

**PATCH** `/todos/:id`

更新指定 TODO 的信息。

#### 请求示例

```bash
# 更新状态为已完成
curl -X PATCH http://localhost:4000/todos/todo_clxxx123 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "status": "COMPLETED"
  }'

# 更新多个字段
curl -X PATCH http://localhost:4000/todos/todo_clxxx123 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "title": "完成项目需求文档（已修订）",
    "description": "更新后的描述",
    "priority": "URGENT",
    "status": "IN_PROGRESS",
    "tags": ["urgent", "in-progress"],
    "customData": {
      "actualHours": 5,
      "notes": "比预期多花了1小时"
    }
  }'
```

#### URL 参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | ✅ | TODO ID |

#### 请求参数（所有字段都是可选的）

| 字段 | 类型 | 说明 |
|------|------|------|
| title | string | 新标题 (1-200字符) |
| description | string | 新描述 |
| priority | string | 新优先级 (LOW/MEDIUM/HIGH/URGENT) |
| status | string | 新状态 (PENDING/IN_PROGRESS/COMPLETED/CANCELLED/DEFERRED) |
| tags | string[] | 新标签数组 |
| customData | object | 新自定义数据 |

#### 响应示例

```json
{
  "id": "todo_clxxx123",
  "title": "完成项目需求文档（已修订）",
  "description": "更新后的描述",
  "priority": "URGENT",
  "status": "IN_PROGRESS",
  "todoDate": "2025-01-15T00:00:00.000Z",
  "completedAt": null,
  "tags": ["urgent", "in-progress"],
  "customData": {
    "actualHours": 5,
    "notes": "比预期多花了1小时"
  },
  "updatedAt": "2025-01-15T14:30:00.000Z"
}
```

**注意**: 当 `status` 更新为 `COMPLETED` 时，系统会自动设置 `completedAt` 为当前时间。

---

### 5. 批量更新 TODO

**POST** `/todos/batch-update`

批量更新多个 TODO 的状态或优先级。

#### 请求示例

```bash
# 批量标记为已完成
curl -X POST http://localhost:4000/todos/batch-update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "todoIds": ["todo_001", "todo_002", "todo_003"],
    "status": "COMPLETED"
  }'

# 批量修改优先级
curl -X POST http://localhost:4000/todos/batch-update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "todoIds": ["todo_004", "todo_005"],
    "priority": "URGENT"
  }'

# 同时更新状态和优先级
curl -X POST http://localhost:4000/todos/batch-update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "todoIds": ["todo_006", "todo_007", "todo_008"],
    "status": "IN_PROGRESS",
    "priority": "HIGH"
  }'
```

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| todoIds | string[] | ✅ | TODO ID 数组（至少1个） |
| status | string | ❌ | 新状态 |
| priority | string | ❌ | 新优先级 |

#### 响应示例

```json
{
  "updated": 3
}
```

---

### 6. 删除 TODO

**DELETE** `/todos/:id`

删除指定的 TODO。

#### 请求示例

```bash
curl -X DELETE http://localhost:4000/todos/todo_clxxx123 \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

#### URL 参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | ✅ | TODO ID |

#### 响应

**HTTP 204 No Content** (成功删除，无响应体)

---

### 7. 手动触发生成今日 TODO

**POST** `/todos/generate/today`

手动触发 Dify AI 智能体生成今日 TODO。

#### 请求示例

```bash
curl -X POST http://localhost:4000/todos/generate/today \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

#### 响应示例

```json
{
  "generated": 5,
  "items": [
    {
      "id": "todo_ai_001",
      "title": "完成XX项目需求评审",
      "description": "与客户确认最终需求，准备进入开发阶段",
      "priority": "HIGH",
      "status": "PENDING",
      "todoDate": "2025-01-15T00:00:00.000Z",
      "source": "AUTO_GENERATED",
      "relatedProjectId": "proj_abc",
      "tags": ["ai-generated", "dify"],
      "customData": {
        "estimatedTime": 2,
        "reason": "项目即将进入开发阶段，需求确认是前置条件",
        "generatedAt": "2025-01-15T08:00:00.000Z"
      }
    }
  ]
}
```

**工作流程**:
1. 收集所有活跃项目数据（项目、合同、里程碑、任务）
2. 收集最近7天的历史 TODO
3. 构建完整上下文发送给 Dify 智能体
4. 智能体分析并生成 TODO 建议
5. 保存到数据库（自动去重）
6. 返回生成的 TODO 列表

---

### 8. 手动发送今日 TODO 通知

**POST** `/todos/notify/today`

手动触发发送今日 TODO 的企业微信通知。

#### 请求示例

```bash
curl -X POST http://localhost:4000/todos/notify/today \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

#### 响应示例

```json
{
  "sent": true,
  "count": 5
}
```

或失败时：

```json
{
  "sent": false,
  "reason": "No todos for today"
}
```

或错误时：

```json
{
  "sent": false,
  "error": "Failed to get WeChat access token: invalid corpid"
}
```

---

### 9. 预览上下文数据（调试用）

**GET** `/todos/context/preview`

查看 Dify 智能体接收到的完整上下文数据，用于调试和优化提示词。

#### 请求示例

```bash
curl -X GET http://localhost:4000/todos/context/preview \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

#### 响应示例

```json
{
  "currentDate": "2025-01-15",
  "statistics": {
    "totalProjects": 5,
    "activeProjects": 3,
    "pendingTasks": 12,
    "overdueTasks": 2,
    "upcomingMilestones": 4
  },
  "projects": [
    {
      "id": "proj_abc",
      "name": "客户管理系统",
      "status": "ACTIVE",
      "type": "DELIVERY",
      "startDate": "2025-01-01",
      "plannedEndDate": "2025-03-31",
      "budgetAmount": 100000,
      "contracts": [
        {
          "contractNo": "CT-2025-001",
          "signDate": "2025-01-05",
          "effectiveDate": "2025-01-10",
          "expiryDate": "2025-12-31",
          "totalAmount": 150000
        }
      ],
      "milestones": [
        {
          "name": "需求确认",
          "dueDate": "2025-01-20",
          "paymentDueDate": "2025-01-25",
          "status": "IN_PROGRESS",
          "deliverableDesc": "需求规格说明书"
        }
      ],
      "tasks": [
        {
          "id": "task_001",
          "name": "需求分析",
          "status": "IN_PROGRESS",
          "priority": "HIGH",
          "dueDate": "2025-01-18",
          "assigneeAgentId": "agent-123",
          "description": "收集并分析客户需求"
        }
      ]
    }
  ],
  "historicalTodos": [
    {
      "date": "2025-01-14",
      "title": "完成技术方案设计",
      "status": "COMPLETED",
      "priority": "HIGH",
      "completedAt": "2025-01-14T16:30:00.000Z"
    }
  ]
}
```

这个数据就是发送给 Dify 智能体的完整上下文。

---

## 错误响应

所有 API 在出错时返回统一的错误格式：

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Invalid todoDate format"
}
```

### 常见错误码

| 状态码 | 说明 | 示例 |
|--------|------|------|
| 400 | 请求参数错误 | 日期格式不正确 |
| 401 | 未授权 | 缺少认证 Headers |
| 404 | 资源不存在 | TODO ID 不存在 |
| 500 | 服务器错误 | Dify API 调用失败 |

---

## 完整使用示例

### 场景 1: 每日工作流程

```bash
# 1. 早上查看今日 TODO
curl -X GET "http://localhost:4000/todos/date/2025-01-15" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 2. 开始处理第一个 TODO
curl -X PATCH http://localhost:4000/todos/todo_001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{"status": "IN_PROGRESS"}'

# 3. 完成 TODO
curl -X PATCH http://localhost:4000/todos/todo_001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{"status": "COMPLETED"}'

# 4. 手动添加临时任务
curl -X POST http://localhost:4000/todos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "todoDate": "2025-01-15",
    "title": "紧急：修复生产环境 Bug",
    "priority": "URGENT"
  }'
```

### 场景 2: 批量管理

```bash
# 1. 查询所有待处理的高优先级 TODO
curl -X GET "http://localhost:4000/todos?status=PENDING&priority=HIGH" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 2. 批量标记为进行中
curl -X POST http://localhost:4000/todos/batch-update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "todoIds": ["todo_001", "todo_002", "todo_003"],
    "status": "IN_PROGRESS"
  }'
```

### 场景 3: AI 生成与调试

```bash
# 1. 预览上下文数据
curl -X GET http://localhost:4000/todos/context/preview \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 2. 手动触发 AI 生成
curl -X POST http://localhost:4000/todos/generate/today \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"

# 3. 发送通知
curl -X POST http://localhost:4000/todos/notify/today \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

---

## 自动化调度

系统会在每天早上 8:00（可配置）自动执行以下操作：

1. 为所有活跃的 Agent 生成今日 TODO
2. 发送企业微信通知

无需手动调用 API，除非需要：
- 重新生成 TODO
- 补发通知
- 调试和测试

---

## 注意事项

1. **去重机制**: 同一天、同一 Agent、同一标题的 TODO 只会创建一次
2. **时区**: 所有日期时间使用配置的时区（默认 Asia/Shanghai）
3. **重试机制**: Dify API 调用失败会自动重试 3 次
4. **权限**: 所有 API 都需要正确的 Agent 认证
5. **关联数据**: 删除项目或任务时，相关 TODO 的关联会自动设为 null

---

## 测试工具推荐

- **Postman**: 导入 API 集合进行测试
- **curl**: 命令行快速测试
- **HTTPie**: 更友好的命令行工具

```bash
# 使用 HTTPie
http POST localhost:4000/todos \
  Authorization:"Bearer your-token" \
  x-agent-tenant-id:agent-123 \
  x-agent-role:admin \
  todoDate="2025-01-15" \
  title="测试 TODO" \
  priority="HIGH"
```

