'use client'

import { useState, useEffect } from 'react'
import {
  FileText, Tags, ImageIcon, Eye, TrendingUp,
  Clock, CheckCircle, XCircle
} from 'lucide-react'
import { Post } from '@/types'
import { GalleryItem } from '@/lib/file-store'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ posts: 0, published: 0, drafts: 0, tags: 0, gallery: 0, views: 0 })
  const [recentPosts, setRecentPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/posts?admin=true').then(r => r.json()),
      fetch('/api/tags').then(r => r.json()),
      fetch('/api/gallery').then(r => r.json()),
    ]).then(([posts, tags, gallery]) => {
      const allPosts = Array.isArray(posts) ? posts : []
      const allTags = Array.isArray(tags) ? tags : []
      const allGallery = Array.isArray(gallery) ? gallery : []
      const published = allPosts.filter((p: Post) => p.published).length
      const views = allPosts.reduce((sum: number, p: Post) => sum + (p.views_count || 0), 0)
      setStats({
        posts: allPosts.length,
        published,
        drafts: allPosts.length - published,
        tags: allTags.length,
        gallery: allGallery.length,
        views,
      })
      setRecentPosts(allPosts.slice(0, 5))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const cards = [
    { label: '总文章', value: stats.posts, icon: FileText, color: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400' },
    { label: '已发布', value: stats.published, icon: CheckCircle, color: 'bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400' },
    { label: '草稿', value: stats.drafts, icon: XCircle, color: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400' },
    { label: '标签', value: stats.tags, icon: Tags, color: 'bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400' },
    { label: '画廊', value: stats.gallery, icon: ImageIcon, color: 'bg-pink-50 text-pink-600 dark:bg-pink-950 dark:text-pink-400' },
    { label: '总浏览', value: stats.views, icon: Eye, color: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">仪表盘</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">博客数据总览</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map(card => {
          const Icon = card.icon
          return (
            <div key={card.label} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className={`w-10 h-10 rounded-lg ${card.color} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{card.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{card.label}</p>
            </div>
          )
        })}
      </div>

      {/* Recent posts */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">最近文章</h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {recentPosts.length === 0 ? (
            <p className="p-4 text-sm text-slate-400">暂无文章</p>
          ) : (
            recentPosts.map(post => (
              <div key={post.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{post.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{post.published ? '已发布' : '草稿'} · {new Date(post.updated_at).toLocaleDateString('zh-CN')}</p>
                </div>
                <span className={`ml-4 px-2 py-0.5 rounded-full text-xs font-medium ${
                  post.published
                    ? 'bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400'
                    : 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
                }`}>
                  {post.published ? '已发布' : '草稿'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
