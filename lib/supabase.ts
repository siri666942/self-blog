import { createClient } from '@supabase/supabase-js'
import { Post, Tag } from '@/types'
import { demoPosts, demoTags } from './demo-data'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const isDemoMode = !supabaseUrl || supabaseUrl.includes('your-project') || !supabaseKey || supabaseKey.includes('your-anon-key')

export const supabase = isDemoMode
  ? null as any
  : createClient(supabaseUrl!, supabaseKey!)

export { isDemoMode }

// 通过 API 获取文章（避免客户端打包 fs 模块）
export async function getPosts(): Promise<Post[]> {
  try {
    const res = await fetch('/api/posts', { cache: 'no-store' })
    if (!res.ok) throw new Error('Failed to fetch')
    return await res.json()
  } catch {
    return demoPosts
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const posts = await getPosts()
    return posts.find(p => p.slug === slug) || null
  } catch {
    return demoPosts.find(p => p.slug === slug) || null
  }
}

export async function getTags(): Promise<Tag[]> {
  if (isDemoMode) return demoTags
  const { data, error } = await supabase.from('tags').select('*').order('name')
  if (error) throw error
  return data || []
}

export async function incrementViews(slug: string) {
  if (isDemoMode) return
  await supabase.rpc('increment_post_views', { post_slug: slug })
}

// 创建文章——调用 API（密码验证在 API 层）
export async function createPost(post: Omit<Post, 'id' | 'views_count'>): Promise<void> {
  const password = (typeof window !== 'undefined' && (window as any).__ADMIN_PASSWORD) || ''
  const res = await fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...post, password }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || '保存失败')
  }
}
