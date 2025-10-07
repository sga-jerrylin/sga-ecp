# 🚀 ECP 系统部署指南

## 📋 概述

本指南帮助你使用 Docker Compose 一键部署 ECP 系统到生产环境。

---

## 🎯 部署架构

```
┌─────────────────────────────────────────┐
│         Docker Compose 环境              │
│                                          │
│  ┌──────────────┐    ┌──────────────┐  │
│  │              │    │              │  │
│  │  ECP App     │───▶│  PostgreSQL  │  │
│  │  (Node.js)   │    │  Database    │  │
│  │              │    │              │  │
│  └──────────────┘    └──────────────┘  │
│         │                                │
│         │                                │
│         ▼                                │
│  ┌──────────────┐                       │
│  │   Volumes    │                       │
│  │  - postgres  │                       │
│  │  - uploads   │                       │
│  └──────────────┘                       │
└─────────────────────────────────────────┘
         │
         ▼
    外部访问 :4000
```

---

## 📦 前置要求

### 服务器要求

- **操作系统**: Linux (Ubuntu 20.04+, CentOS 7+) 或 macOS
- **CPU**: 2 核心以上
- **内存**: 4GB 以上
- **磁盘**: 20GB 以上可用空间

### 软件要求

- **Docker**: 20.10.0+
- **Docker Compose**: 2.0.0+

### 检查安装

```bash
# 检查 Docker 版本
docker --version

# 检查 Docker Compose 版本
docker compose version
```

如果未安装，请参考：
- Docker: https://docs.docker.com/engine/install/
- Docker Compose: https://docs.docker.com/compose/install/

---

## 🚀 快速部署（一键启动）

### 步骤 1: 获取代码

```bash
# 克隆仓库
git clone <repository-url>
cd sga-ecp

# 或者上传代码到服务器
scp -r ./sga-ecp user@server:/path/to/deploy/
```

### 步骤 2: 配置环境变量

```bash
# 复制生产环境配置模板
cp .env.production.example .env.production

# 编辑配置文件
nano .env.production
```

**必须修改的配置**:

```bash
# 数据库密码（强密码）
POSTGRES_PASSWORD=your-strong-password-here

# Dify API 配置
DIFY_API_URL=http://your-dify-server/v1
DIFY_API_KEY=your-dify-api-key

# 企业微信配置
WECHAT_CORP_ID=your-corp-id
WECHAT_AGENT_ID=your-agent-id
WECHAT_AGENT_SECRET=your-agent-secret
```

### 步骤 3: 启动服务

```bash
# 使用生产环境配置启动
docker compose --env-file .env.production up -d

# 查看启动日志
docker compose logs -f
```

### 步骤 4: 验证部署

```bash
# 检查服务状态
docker compose ps

# 应该看到两个服务都是 healthy 状态
# NAME          STATUS
# ecp-app       Up (healthy)
# ecp-postgres  Up (healthy)

# 测试 API
curl http://localhost:4000/
```

### 步骤 5: 导入初始数据

访问 `http://your-server:4000/import.html` 上传 Excel 文件导入数据。

---

## 🔧 详细配置说明

### 环境变量配置

#### 数据库配置

```bash
POSTGRES_DB=ecp              # 数据库名称
POSTGRES_USER=ecp            # 数据库用户名
POSTGRES_PASSWORD=强密码      # 数据库密码（必须修改）
POSTGRES_PORT=5432           # 数据库端口
```

#### 应用配置

```bash
NODE_ENV=production          # 运行环境
APP_PORT=4000                # 应用端口
LOG_LEVEL=info               # 日志级别 (debug/info/warn/error)
```

#### Dify AI 配置

```bash
DIFY_API_URL=http://192.144.232.60/v1    # Dify API 地址
DIFY_API_KEY=your-key                     # Dify API 密钥
DIFY_CONVERSATION_ID=todo-generation      # 会话 ID
DIFY_USER_ID=system-scheduler             # 用户 ID
DIFY_MAX_RETRIES=3                        # 最大重试次数
DIFY_RETRY_DELAY=2000                     # 重试延迟（毫秒）
```

#### 企业微信配置

```bash
WECHAT_CORP_ID=wxabcdef123456            # 企业 ID
WECHAT_AGENT_ID=1000001                  # 应用 ID
WECHAT_AGENT_SECRET=your-secret          # 应用 Secret
```

#### TODO 系统配置

```bash
TODO_GENERATION_TIME=0 8 * * *           # Cron 表达式（每天 8:00）
TODO_TIMEZONE=Asia/Shanghai              # 时区
```

---

## 📊 Docker Compose 命令

### 启动服务

```bash
# 后台启动
docker compose up -d

# 查看日志
docker compose logs -f

# 只查看应用日志
docker compose logs -f app
```

### 停止服务

```bash
# 停止服务（保留数据）
docker compose stop

# 停止并删除容器（保留数据卷）
docker compose down

# 停止并删除所有（包括数据卷）⚠️ 危险操作
docker compose down -v
```

### 重启服务

```bash
# 重启所有服务
docker compose restart

# 只重启应用
docker compose restart app
```

### 更新服务

```bash
# 拉取最新代码
git pull

# 重新构建并启动
docker compose up -d --build

# 查看日志确认更新成功
docker compose logs -f app
```

### 查看状态

```bash
# 查看服务状态
docker compose ps

# 查看资源使用
docker stats ecp-app ecp-postgres
```

---

## 🗄️ 数据管理

### 数据库备份

```bash
# 备份数据库
docker compose exec postgres pg_dump -U ecp ecp > backup_$(date +%Y%m%d_%H%M%S).sql

# 或使用 pg_dumpall 备份所有数据库
docker compose exec postgres pg_dumpall -U ecp > backup_all_$(date +%Y%m%d_%H%M%S).sql
```

### 数据库恢复

```bash
# 恢复数据库
cat backup_20250107_120000.sql | docker compose exec -T postgres psql -U ecp -d ecp
```

### 数据卷管理

```bash
# 查看数据卷
docker volume ls | grep ecp

# 备份数据卷
docker run --rm -v sga-ecp_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_data_backup.tar.gz -C /data .

# 恢复数据卷
docker run --rm -v sga-ecp_postgres_data:/data -v $(pwd):/backup alpine tar xzf /backup/postgres_data_backup.tar.gz -C /data
```

---

## 🔒 安全配置

### 1. 修改默认密码

```bash
# 修改 .env.production 中的密码
POSTGRES_PASSWORD=使用强密码（至少16位，包含大小写字母、数字、特殊字符）
```

### 2. 限制端口访问

如果不需要外部直接访问数据库，可以注释掉端口映射：

```yaml
# docker-compose.yml
services:
  postgres:
    # ports:
    #   - "5432:5432"  # 注释掉这行
```

### 3. 使用防火墙

```bash
# Ubuntu/Debian
sudo ufw allow 4000/tcp
sudo ufw enable

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=4000/tcp
sudo firewall-cmd --reload
```

### 4. 配置 HTTPS（推荐）

使用 Nginx 反向代理：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 📈 监控和日志

### 查看日志

```bash
# 实时查看所有日志
docker compose logs -f

# 查看最近 100 行日志
docker compose logs --tail=100

# 只查看错误日志
docker compose logs | grep ERROR
```

### 进入容器

```bash
# 进入应用容器
docker compose exec app sh

# 进入数据库容器
docker compose exec postgres psql -U ecp -d ecp
```

### 健康检查

```bash
# 检查应用健康状态
curl http://localhost:4000/

# 检查数据库连接
docker compose exec app npx prisma db pull
```

---

## 🐛 故障排查

### 问题 1: 容器启动失败

```bash
# 查看详细日志
docker compose logs app

# 常见原因：
# 1. 端口被占用 -> 修改 APP_PORT
# 2. 数据库未就绪 -> 等待数据库健康检查通过
# 3. 环境变量错误 -> 检查 .env.production
```

### 问题 2: 数据库连接失败

```bash
# 检查数据库是否运行
docker compose ps postgres

# 检查数据库日志
docker compose logs postgres

# 测试数据库连接
docker compose exec postgres psql -U ecp -d ecp -c "SELECT 1;"
```

### 问题 3: 迁移失败

```bash
# 手动运行迁移
docker compose exec app npx prisma migrate deploy

# 重置数据库（⚠️ 会删除所有数据）
docker compose exec app npx prisma migrate reset
```

### 问题 4: 内存不足

```bash
# 限制容器内存使用
# 在 docker-compose.yml 中添加：
services:
  app:
    deploy:
      resources:
        limits:
          memory: 2G
```

---

## 🔄 升级指南

### 升级步骤

```bash
# 1. 备份数据
docker compose exec postgres pg_dump -U ecp ecp > backup_before_upgrade.sql

# 2. 停止服务
docker compose down

# 3. 拉取最新代码
git pull

# 4. 重新构建
docker compose build --no-cache

# 5. 启动服务
docker compose up -d

# 6. 查看日志确认
docker compose logs -f app
```

---

## 📝 生产环境检查清单

部署前请确认：

- [ ] 已修改数据库密码为强密码
- [ ] 已配置 Dify API 地址和密钥
- [ ] 已配置企业微信凭证
- [ ] 已配置防火墙规则
- [ ] 已设置定期备份计划
- [ ] 已配置 HTTPS（推荐）
- [ ] 已测试数据导入功能
- [ ] 已测试 TODO 生成功能
- [ ] 已测试企业微信通知
- [ ] 已配置监控告警（可选）

---

## 🎉 部署完成

恭喜！你已经成功部署 ECP 系统。

### 下一步

1. 访问 `http://your-server:4000/import.html` 导入初始数据
2. 测试 API 功能
3. 配置定时任务
4. 设置监控和告警

### 获取帮助

- 查看文档：`docs/` 目录
- 提交问题：GitHub Issues
- 联系支持：support@example.com

---

## 📚 相关文档

- [快速导入指南](./QUICK_START_IMPORT.md)
- [API 文档](./API_INDEX.md)
- [Excel 模板说明](../excel_templates/README.md)

