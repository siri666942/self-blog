'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Post } from '@/types'
import {
  Pencil, Trash2, Eye, EyeOff, Search, ArrowUpDown,
  AlertTriangle, X
} from 'lucide-react'

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [filtered, setFiltered] = useState<Post[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState<Post | null>(null)
  const [toast, setToast] = useState('')

  const getPassword = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('blog_admin_pwd') || ''
    }
    return ''
  }

  useEffect(() => {
    fetch('/api/posts?admin=true')
      .then(r => r.json())
      .then(data => {
        const arr = Array.isArray(data) ? data : []
        setPosts(arr)
        setFiltered(arr)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    const s = search.toLowerCase()
    setFiltered(posts.filter(p =>
      p.title.toLowerCase().includes(s) ||
      p.slug.toLowerCase().includes(s) ||
      p.tags?.some(t => t.toLowerCase().includes(s))
    ))
  }, [search, posts])

  const togglePublish = async (post: Post) => {
    const res = await fetch('/api/posts', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: getPassword(), slug: post.slug, published: !post.published }),
    })
    if (res.ok) {
      setPosts(posts.map(p => p.slug === post.slug ? { ...p, published: !p.published } : p))
      showToast(post.published ? '已设为草稿' : '已发布')
    }
  }

  const doDelete = async () => {
    if (!deleteModal) return
    const res = await fetch(`/api/posts?slug=${deleteModal.slug}&password=${encodeURIComponent(getPassword())}`, { method: 'DELETE' })
    if (res.ok) {
      setPosts(posts.filter(p => p.slug !== deleteModal.slug))
      showToast('已删除')
    }
    setDeleteModal(null)
  }

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">文章管理</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">共 {posts.length} 篇文章</p>
        </div>
        <Link href="/admin/write" className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity">
          + 写文章
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text" value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜索标题、slug、标签..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 placeholder:text-slate-400"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-slate-400">标题</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Slug</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-slate-400">标签</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-slate-400">状态</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-slate-400">更新</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-slate-400">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map(post => (
                <tr key={post.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900 dark:text-white">{post.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{post.excerpt}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400 font-mono text-xs">{post.slug}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {post.tags?.map(tag => (
                        <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => togglePublish(post)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                        post.published
                          ? 'bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400'
                          : 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
                      }`}
                    >
                      {post.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {post.published ? '已发布' : '草稿'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">
                    {new Date(post.updated_at).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/write?edit=${post.slug}`} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors" title="编辑">
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button onClick={() => setDeleteModal(post)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-slate-500 dark:text-slate-400 hover:text-red-600 transition-colors" title="删除">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-400 text-sm">暂无文章</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">确认删除</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">「{deleteModal.title}」将被永久删除</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModal(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                取消
              </button>
              <button onClick={doDelete} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors">
                删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-in slide-in-from-bottom-2">
          {toast}
        </div>
      )}
    </div>
  )
}
