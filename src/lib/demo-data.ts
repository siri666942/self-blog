import { Post, Tag } from '@/types'

export const demoPosts: Post[] = [
  {
    id: '1',
    title: '欢迎来到多巴胺博客',
    slug: 'welcome',
    content: '# 欢迎来到多巴胺博客\n\n这是你的第一篇示例文章。\n\n## 特性\n\n- ✨ 多巴胺配色\n- 📝 Markdown 支持\n- 📱 响应式设计\n\n去后台写你自己的文章吧！',
    excerpt: '这是你的个人博客，用亮色的方式记录每一个彩色瞬间。',
    cover_image: '',
    tags: ['欢迎', '示例'],
    published: true,
    published_at: '2026-05-10T00:00:00Z',
    updated_at: '2026-05-10T00:00:00Z',
    views_count: 42,
  },
  {
    id: '2',
    title: 'Build to Understand',
    slug: 'build-to-understand',
    content: '# Build to Understand\n\n真正的理解来自亲手构建。\n\n> "命名不等于理解。"\n\n先构造最小电路，不要先背一般公式。',
    excerpt: '关于学习、构建和理解的一些随想。',
    cover_image: '',
    tags: ['学习', '思考'],
    published: true,
    published_at: '2026-05-09T00:00:00Z',
    updated_at: '2026-05-09T00:00:00Z',
    views_count: 128,
  },
]

export const demoTags: Tag[] = [
  { id: '1', name: '欢迎', color: 'pink' },
  { id: '2', name: '示例', color: 'blue' },
  { id: '3', name: '学习', color: 'green' },
  { id: '4', name: '思考', color: 'purple' },
]
