#!/usr/bin/env bash
set -e

echo "=== Building Next.js standalone ==="
cd /root/.openclaw/workspace/my-dopamine-blog
NODE_OPTIONS="--max-old-space-size=4096" npx next build

echo "=== Preparing standalone bundle ==="
rm -rf /tmp/deploy-bundle
mkdir -p /tmp/deploy-bundle

# 复制 standalone 所有内容（包括隐藏目录）
cp -r .next/standalone/. /tmp/deploy-bundle/

# 复制 static 到 standalone/.next/static
mkdir -p /tmp/deploy-bundle/.next/static
cp -r .next/static/* /tmp/deploy-bundle/.next/static/

# 复制 public 目录
mkdir -p /tmp/deploy-bundle/public
cp -r public/* /tmp/deploy-bundle/public/ 2>/dev/null || true

echo "=== Bundle structure ==="
ls -la /tmp/deploy-bundle/
ls -la /tmp/deploy-bundle/.next/
ls -la /tmp/deploy-bundle/.next/static/css/ 2>/dev/null || echo "No CSS dir"

echo "=== Creating tar.gz ==="
tar czf /tmp/deploy-bundle.tar.gz -C /tmp/deploy-bundle .

echo "=== Uploading to server ==="
sshpass -p '@sunrui2025' scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null /tmp/deploy-bundle.tar.gz root@85.121.122.124:/opt/dopamine-blog/

echo "=== Deploying on server ==="
sshpass -p '@sunrui2025' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null root@85.121.122.124 '
cd /opt/dopamine-blog

# 保存图片
mkdir -p /tmp/deploy-images
cp app/public/images/* /tmp/deploy-images/ 2>/dev/null || true
cp app/images/* /tmp/deploy-images/ 2>/dev/null || true

# 停止旧容器
docker stop app 2>/dev/null || true
docker rm app 2>/dev/null || true

# 清理旧目录
rm -rf app

# 解压新构建产物
mkdir -p app
tar xzf deploy-bundle.tar.gz -C app
rm -f deploy-bundle.tar.gz

# 恢复图片
mkdir -p app/public/images
cp /tmp/deploy-images/* app/public/images/ 2>/dev/null || true
rm -rf /tmp/deploy-images

# 验证
echo "=== Verification ==="
ls -la app/
ls -la app/.next/
ls -la app/.next/static/css/
ls -la app/public/images/

# 启动新容器
docker run -d \
  --name app \
  --network blog-network \
  -e ADMIN_PASSWORD=blog-admin-2025 \
  -e NEXT_PUBLIC_SUPABASE_URL="" \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY="" \
  -v /opt/dopamine-blog/app:/app \
  -w /app \
  -p 3000:3000 \
  node:20-slim \
  node server.js

echo "=== Reloading nginx ==="
docker exec dopamine-nginx nginx -s reload

sleep 2
echo "=== Health check ==="
curl -s -o /dev/null -w "HTTP %{http_code}\n" https://blog.beingecho.tech/
'

echo "=== Deploy complete ==="
