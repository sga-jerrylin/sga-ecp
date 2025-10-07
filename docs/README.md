# ECP Agent-First ERP - API 文档目录

## 📚 文档导航

### 🔍 从这里开始

**[API_INDEX.md](./API_INDEX.md)** - 所有 API 端点的完整索引和快速参考

这是最全面的文档，包含：
- 所有模块的端点列表
- 通用响应格式
- 完整工作流程示例
- 状态码说明

---

## 📖 模块文档

### 1. [系统管理 API](./API_SYSTEM.md)

**Base URL**: `/system/agents`

**功能**:
- Agent 注册
- Agent 查询

**端点数**: 2

---

### 2. [财务管理 API](./API_FINANCE.md)

**Base URL**: `/finance/*`

**功能**:
- 收入管理 (`/finance/income`)
- 支出管理 (`/finance/expense`)
- 凭证管理 (`/finance/vouchers`)
- 分配规则 (`/finance/allocation`)
- 权益管理 (`/finance/equity`)

**端点数**: 10+

---

### 3. [CRM API](./API_CRM.md)

**Base URL**: `/crm/*`

**功能**:
- 客户管理 (`/crm/customers`)
- 商机管理 (`/crm/opportunities`)
- 销售阶段 (`/crm/stages`)
- 客户互动 (`/crm/interactions`)
- 文档管理 (`/crm/documents`)

**端点数**: 15+

---

### 4. [项目管理 API](./API_PROJECT.md)

**Base URL**: `/projects/*`

**功能**:
- 项目管理 (`/projects`)
- 合同管理 (`/projects/contracts`)
- 任务管理 (`/projects/tasks`)
- 任务调度 (`/projects/scheduler`)
- 项目通知 (`/projects/notifications`)
- 项目文档 (`/projects/documents`)
- 项目财务 (`/projects/finance`)
- 项目报表 (`/projects/reports`)
- 变更历史 (`/projects/history`)

**端点数**: 30+

---

### 5. [TODO 系统 API](./TODO_API_REFERENCE.md) ⭐

**Base URL**: `/todos`

**功能**:
- 创建/查询/更新/删除 TODO
- AI 自动生成每日 TODO
- 企业微信通知
- 批量操作
- 上下文预览（调试）

**端点数**: 9

**特色**:
- 🤖 Dify AI 集成
- 📅 每天早上 8 点自动生成
- 💬 保持对话上下文
- 📱 企业微信推送

---

## 🚀 快速开始

### 1. 查看 API 索引

从 [API_INDEX.md](./API_INDEX.md) 开始，了解所有可用的 API 端点。

### 2. 选择模块

根据需求选择对应的模块文档：
- 需要管理用户？→ [API_SYSTEM.md](./API_SYSTEM.md)
- 需要记录收支？→ [API_FINANCE.md](./API_FINANCE.md)
- 需要管理客户？→ [API_CRM.md](./API_CRM.md)
- 需要管理项目？→ [API_PROJECT.md](./API_PROJECT.md)
- 需要 AI 任务规划？→ [TODO_API_REFERENCE.md](./TODO_API_REFERENCE.md)

### 3. 查看详细示例

每个模块文档都包含：
- ✅ 完整的 curl 请求示例
- ✅ 详细的参数说明表格
- ✅ 真实的请求/响应 JSON
- ✅ 多种使用场景

---

## 📝 文档约定

### 请求示例格式

所有请求示例都使用 `curl` 命令，可以直接复制到终端运行：

```bash
curl -X POST http://localhost:4000/endpoint \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{"field": "value"}'
```

### 参数说明表格

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| field | string | ✅ | 字段说明 | "value" |

- ✅ = 必填字段
- ❌ = 可选字段

### 响应示例

所有响应示例都是真实的 JSON 格式，包含完整的字段。

---

## 🔧 测试工具

### 推荐工具

1. **curl** - 命令行工具（所有示例都基于 curl）
2. **Postman** - 图形化 API 测试工具
3. **HTTPie** - 更友好的命令行工具

### HTTPie 示例

```bash
http POST localhost:4000/todos \
  Authorization:"Bearer your-token" \
  x-agent-tenant-id:agent-123 \
  x-agent-role:admin \
  todoDate="2025-01-15" \
  title="测试 TODO"
```

---

## 📌 注意事项

### 认证

除了 Agent 注册接口，所有 API 都需要认证 Headers：

```
Authorization: Bearer <token>
x-agent-tenant-id: <agent-id>
x-agent-role: <role>
```

### 日期格式

所有日期字段使用 ISO 8601 格式：

```
2025-01-15T10:00:00Z
```

### 货币代码

货币代码使用 3 位 ISO 4217 标准：

```
CNY - 人民币
USD - 美元
EUR - 欧元
```

---

## 🆘 获取帮助

### 查看日志

开发模式下启动服务：

```bash
npm run dev
```

所有请求和响应都会输出到控制台。

### 查看数据库

使用 Prisma Studio：

```bash
npx prisma studio
```

### 调试 TODO 系统

查看 Dify 接收的上下文数据：

```bash
curl -X GET http://localhost:4000/todos/context/preview \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

---

## 📅 更新记录

### 2025-01-15
- ✅ 创建完整的 API 文档体系
- ✅ 添加 TODO 系统详细文档
- ✅ 统一文档格式和示例

---

## 📧 反馈

如有问题或建议，请查看：
- 主 README: [../README.md](../README.md)
- API 索引: [API_INDEX.md](./API_INDEX.md)

