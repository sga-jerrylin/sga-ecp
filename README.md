# 🚀 SGA-CEP - Solo Genius Agent Comprehensive Enterprise Platform

**Solo Genius Agent - Comprehensive Enterprise Platform** 是一个生产级企业管理平台，专为独立开发者、小型团队和 Solo Genius 设计。基于 Agent-First 理念，提供完整的财务管理、CRM、项目管理和 AI 驱动的智能任务规划功能。

## 技术栈

- **运行时**: Node.js >= 18.18.0
- **Web 框架**: Fastify 4.x
- **数据库**: PostgreSQL 16
- **ORM**: Prisma 5.x
- **验证**: Zod
- **语言**: TypeScript
- **AI 集成**: Dify
- **通知**: 企业微信

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env` 并配置：

```bash
cp .env.example .env
```

必需配置：
```bash
# 数据库
DATABASE_URL=postgresql://ecp:ecp@localhost:5432/ecp

# JWT 密钥
JWT_SECRET=your-secret-key

# Dify AI（用于 TODO 生成）
DIFY_API_URL=http://192.144.232.60/v1
DIFY_API_KEY=your-api-key
DIFY_CONVERSATION_ID=todo-generation-conversation
DIFY_USER_ID=system-scheduler

# 企业微信（可选）
WECHAT_CORP_ID=your_corp_id
WECHAT_AGENT_ID=your_agent_id
WECHAT_AGENT_SECRET=your_secret
```

### 3. 启动数据库

```bash
docker compose up -d
```

### 4. 运行数据库迁移

```bash
npx prisma migrate dev
npx prisma generate
```

### 5. 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm run build
npm start
```

服务将在 `http://localhost:4000` 启动。

## 核心功能模块

### 1. 系统管理
- Agent 注册和管理
- 用户身份认证
- 权限控制

### 2. 财务管理
- 收入记录和管理
- 支出记录和管理
- 凭证生命周期管理
- 分配规则和应用
- 权益实体/模板/结算
- 财务报表

### 3. CRM 客户关系管理
- 客户信息管理
- 销售阶段管理
- 商机跟踪
- 客户互动记录
- 文档管理

### 4. 项目管理
- 项目组合管理
- 合同和里程碑
- 任务管理和调度引擎
- 项目通知
- 项目文档和交付物
- 项目财务和分配
- 项目分析和变更历史

### 5. AI 驱动的 TODO 系统 ⭐
- **智能生成**: 每天早上 8 点自动生成当日工作任务
- **Dify 集成**: 基于项目、任务、里程碑数据智能分析
- **上下文学习**: 保持对话历史，持续优化建议
- **企业微信通知**: 自动推送每日 TODO 列表
- **完整管理**: 支持手动创建、更新、批量操作

## API 文档

### 📖 [完整 API 索引](./docs/API_INDEX.md)

查看所有 API 端点的完整列表和快速参考。

### 📚 模块 API 文档

| 模块 | 文档链接 | 说明 |
|------|---------|------|
| **API 索引** | [API_INDEX.md](./docs/API_INDEX.md) | **所有 API 端点总览** |
| **批量导入** | [IMPORT_UI_GUIDE.md](./docs/IMPORT_UI_GUIDE.md) | **Web 界面导入数据（推荐）** ⭐ |
| 导入指南 | [IMPORT_GUIDE.md](./docs/IMPORT_GUIDE.md) | Excel/CSV 批量导入详细说明 |
| 部署指南 | [DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md) | Docker Compose 一键部署 |
| 系统管理 | [API_SYSTEM.md](./docs/API_SYSTEM.md) | Agent 注册、查询、批量导入 |
| 财务管理 | [API_FINANCE.md](./docs/API_FINANCE.md) | 收入、支出管理 |
| CRM | [API_CRM.md](./docs/API_CRM.md) | 客户、商机、互动管理 |
| 项目管理 | [API_PROJECT.md](./docs/API_PROJECT.md) | 项目、任务、合同管理 |
| TODO 系统 | [TODO_API_REFERENCE.md](./docs/TODO_API_REFERENCE.md) | AI 驱动的每日任务管理 |

### 认证方式

所有 API 端点都需要以下认证 Headers：

```bash
Authorization: Bearer <token>
x-agent-tenant-id: <agent-id>
x-agent-role: <role>
```

### 快速示例

#### 批量导入期初数据（推荐首次使用）

**方式 1: 使用 Web 界面（最简单）**

1. 启动服务器：`npm run dev`
2. 打开浏览器访问：`http://localhost:4000/import.html`
3. 准备 Excel 文件（参考 `excel_templates/README.md`）
4. 拖拽或点击上传文件
5. 等待导入完成

**方式 2: 使用 API**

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
    "expense": [...]
  }'
```

详细的 Excel 模板和导入指南：[IMPORT_GUIDE.md](./docs/IMPORT_GUIDE.md)

#### 创建 Agent

```bash
curl -X POST http://localhost:4000/system/agents \
  -H "Content-Type: application/json" \
  -d '{
    "name": "张三",
    "role": "项目经理",
    "defaultCurrency": "CNY"
  }'
```

#### 创建项目

```bash
curl -X POST http://localhost:4000/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin" \
  -d '{
    "name": "客户管理系统开发",
    "projectType": "DELIVERY",
    "status": "INITIATED",
    "budgetAmount": 500000,
    "currency": "CNY"
  }'
```

#### 手动生成今日 TODO

```bash
curl -X POST http://localhost:4000/todos/generate/today \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

#### 查看今日 TODO

```bash
curl -X GET "http://localhost:4000/todos/date/2025-01-15" \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

## 数据库管理

### 查看数据库

```bash
npx prisma studio
```

### 创建新迁移

```bash
npx prisma migrate dev --name your_migration_name
```

### 重置数据库（⚠️ 会删除所有数据）

```bash
npx prisma migrate reset
```

## 开发工具

### 代码检查和格式化

```bash
# 代码检查
npm run lint

# 代码格式化
npm run format
```

### 日志查看

开发模式下，所有日志会实时输出到控制台，包括：
- HTTP 请求日志
- 数据库查询日志
- Dify API 调用日志
- 企业微信通知日志
- 定时任务执行日志

## 项目结构

```
ecp-agent-first-erp/
├── docs/                    # API 文档
│   ├── API_SYSTEM.md       # 系统管理 API
│   ├── API_FINANCE.md      # 财务管理 API
│   ├── API_CRM.md          # CRM API
│   ├── API_PROJECT.md      # 项目管理 API
│   └── TODO_API_REFERENCE.md # TODO 系统 API
├── prisma/
│   └── schema.prisma       # 数据库模型定义
├── src/
│   ├── config/             # 配置文件
│   ├── infra/              # 基础设施（数据库、Dify、微信）
│   ├── modules/            # 业务模块
│   │   ├── agents/         # Agent 管理
│   │   ├── finance/        # 财务模块
│   │   ├── crm/            # CRM 模块
│   │   ├── project/        # 项目管理模块
│   │   └── todo/           # TODO 模块
│   ├── plugins/            # Fastify 插件
│   ├── routes/             # API 路由
│   ├── app.ts              # 应用配置
│   └── server.ts           # 服务器入口
├── .env.example            # 环境变量示例
├── docker-compose.yml      # Docker 配置
└── package.json
```

## 核心概念

### Agent-First 架构

系统中的每个租户都是一个 **Agent**，代表一个独立的工作实体（个人或团队）。所有数据都按 Agent 隔离。

### 认证机制

每个 API 请求需要三个关键 Headers：
- `Authorization`: JWT Token
- `x-agent-tenant-id`: Agent ID（租户标识）
- `x-agent-role`: 角色代码（权限控制）

### TODO 自动生成流程

```
每天早上 8:00
    ↓
收集项目数据（合同、里程碑、任务）
    ↓
收集历史 TODO（最近 7 天）
    ↓
构建完整上下文
    ↓
调用 Dify AI 智能体
    ↓
智能体分析并生成 TODO 建议
    ↓
保存到数据库
    ↓
发送企业微信通知
```

## 常见问题

### 如何修改 TODO 生成时间？

编辑 `.env` 文件：
```bash
TODO_GENERATION_TIME=09:30  # 改为早上 9:30
```

### 如何禁用企业微信通知？

不配置或留空企业微信相关环境变量即可。

### 如何查看 Dify 调用的上下文数据？

```bash
curl -X GET http://localhost:4000/todos/context/preview \
  -H "Authorization: Bearer your-token" \
  -H "x-agent-tenant-id: agent-123" \
  -H "x-agent-role: admin"
```

### 数据库连接失败怎么办？

1. 确认 PostgreSQL 正在运行：`docker ps`
2. 检查 `DATABASE_URL` 配置是否正确
3. 确认数据库用户权限

## 技术支持

- 查看详细的 API 文档：`docs/` 目录
- 查看服务器日志：`npm run dev` 输出
- 查看数据库：`npx prisma studio`

## 许可证

MIT
