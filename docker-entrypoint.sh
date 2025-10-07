#!/bin/sh
set -e

echo "🚀 Starting ECP Application..."

# 设置 OpenSSL 环境变量
export OPENSSL_CONF=/dev/null

# 等待数据库就绪
echo "⏳ Waiting for database to be ready..."
max_attempts=30
attempt=0

until nc -z postgres 5432 2>/dev/null; do
  attempt=$((attempt + 1))
  if [ $attempt -ge $max_attempts ]; then
    echo "❌ Database connection timeout after $max_attempts attempts"
    exit 1
  fi
  echo "   Database is unavailable - sleeping (attempt $attempt/$max_attempts)"
  sleep 2
done

echo "✅ Database is ready!"

# 运行数据库迁移
echo "🔄 Running database migrations..."
npx prisma migrate deploy

echo "✅ Migrations completed!"

# 启动应用
echo "🎉 Starting application..."
exec "$@"

