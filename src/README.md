# 🎨 Dopamine Blog

一个充满活力的多巴胺配色个人博客，使用 Next.js 14 + Supabase + Tailwind CSS 构建。

## 特性

- ✨ **多巴胺配色** — 粉、黄、蓝、绿、紫、橙，大胆撞色但不刺眼
- 📝 **Markdown 支持** — 文章使用 Markdown 编写，支持 GFM 语法
- 🗄️ **Supabase 数据库** — PostgreSQL 驱动，自带阅读量统计、标签系统
- 📱 **响应式设计** — 移动端到桌面端完美适配
- ⚡ **Next.js 14 App Router** — 服务端组件 + 客户端交互
- 🎭 **亮/暖风格** — 不是冷淡极简，是温暖活泼

## 快速开始

### 1. 安装依赖

```bash
cd my-dopamine-blog
npm install
```

### 2. 配置 Supabase

1. 去 [supabase.com](https://supabase.com) 创建一个免费项目
2. 在 SQL Editor 中执行 `supabase/migrations/001_init.sql` 的内容
3. 复制项目 URL 和 Anon Key

### 3. 配置环境变量

创建 `.env.local`：

```
NEXT_PUBLIC_SUPABASE_URL=你的_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的_anon_key
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:3000`

### 5. 写第一篇文章

点击右上角的「写文章」按钮，进入后台管理页面。

## 部署

### Vercel（推荐）

```bash
npm i -g vercel
vercel
```

在 Vercel Dashboard 中添加环境变量。

## 技术栈

- **框架**: Next.js 14 (App Router)
- **数据库**: Supabase (PostgreSQL)
- **样式**: Tailwind CSS
- **字体**: Inter + Space Grotesk
- **Markdown**: react-markdown + remark-gfm
- **图标**: Lucide React

## 自定义

### 修改配色

编辑 `tailwind.config.ts` 中的 `colors.dopamine` 部分。

### 修改字体

编辑 `app/layout.tsx` 中的 `Inter` 和 `Space_Grotesk` 字体导入。

### 添加新功能

- 评论系统: 接入 Supabase Realtime
- 全文搜索: 使用 Supabase Full Text Search
- 订阅 RSS: 添加 `app/rss.xml/route.ts`

## 截图

![首页](screenshot-home.png)
![文章](screenshot-post.png)

---

Built with 💗 and 🎨
