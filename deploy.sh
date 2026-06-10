#!/bin/bash
set -e

PROJECT_DIR="/opt/dopamine-blog"

echo "🚀 部署多巴胺博客..."

# 创建目录
mkdir -p $PROJECT_DIR
cd $PROJECT_DIR

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo "安装 Docker..."
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
fi

if ! command -v docker-compose &> /dev/null; then
    echo "安装 Docker Compose..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
fi

echo "✅ Docker 就绪"
echo ""
echo "⚠️  现在需要 Supabase 凭证才能构建"
echo "请提供以下信息："
echo "  1. NEXT_PUBLIC_SUPABASE_URL"
echo "  2. NEXT_PUBLIC_SUPABASE_ANON_KEY"
echo ""
echo "如果你没有，去 https://supabase.com 快速创建一个免费项目"
echo "在 Project Settings → API 里能找到这两个值"
