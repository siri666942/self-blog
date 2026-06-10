// 数据库初始化 SQL
// 在 Supabase SQL Editor 中执行

-- 创建文章表
CREATE TABLE IF NOT EXISTS posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  excerpt TEXT,
  cover_image TEXT,
  tags TEXT[] DEFAULT '{}',
  published BOOLEAN DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  views_count INTEGER DEFAULT 0
);

-- 创建标签表（可选，用于标签管理）
CREATE TABLE IF NOT EXISTS tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  color TEXT DEFAULT 'blue'
);

-- 创建阅读量自增函数
CREATE OR REPLACE FUNCTION increment_post_views(post_slug TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE posts 
  SET views_count = views_count + 1 
  WHERE slug = post_slug;
END;
$$ LANGUAGE plpgsql;

-- 启用 RLS（行级安全）
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- 创建允许匿名读取已发布文章的政策
CREATE POLICY "Allow public read published posts" ON posts
  FOR SELECT USING (published = true);

-- 创建允许认证用户所有操作的政策（你需要配置 Supabase Auth）
CREATE POLICY "Allow authenticated users full access" ON posts
  FOR ALL USING (auth.role() = 'authenticated');

-- 创建索引优化查询
CREATE INDEX idx_posts_slug ON posts(slug);
CREATE INDEX idx_posts_published ON posts(published, published_at DESC);
