'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Save, Loader2, X, Plus, ImageIcon, Trash2
} from 'lucide-react'
import { Post } from '@/types'

export default function AdminWritePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editSlug = searchParams.get('edit')

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')
  const [published, setPublished] = useState(true)
  const [coverImage, setCoverImage] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [uploading, setUploading] = useState(false)

  const isEditing = !!editSlug

  const getPassword = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('blog_admin_pwd') || ''
    }
    return ''
  }

  useEffect(() => {
    if (isEditing) {
      fetch('/api/posts?admin=true')
        .then(r => r.json())
        .then((posts: Post[]) => {
          const post = posts.find(p => p.slug === editSlug)
          if (post) {
            setTitle(post.title)
            setSlug(post.slug)
            setExcerpt(post.excerpt || '')
            setContent(post.content)
            setTags(post.tags || [])
            setPublished(post.published)
            setCoverImage(post.cover_image || '')
          }
        })
    }
  }, [editSlug, isEditing])

  const generateSlug = (text: string) => {
    return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').substring(0, 60)
  }

  const handleTitleChange = (value: string) => {
    setTitle(value)
    if (!isEditing && !slug) setSlug(generateSlug(value))
  }

  const addTag = () => {
    if (newTag && !tags.includes(newTag)) {
      setTags([...tags, newTag])
      setNewTag('')
    }
  }

  const removeTag = (tag: string) => setTags(tags.filter(t => t !== tag))

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'x-admin-password': getPassword() },
        body: form,
      })
      const data = await res.json()
      if (data.url) setCoverImage(data.url)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async () => {
    if (!title || !slug || !content) {
      setSaveError('请填写标题、链接标识和内容')
      return
    }
    setSaveError('')
    setSaving(true)

    try {
      const payload = {
        password: getPassword(),
        title,
        slug,
        excerpt: excerpt || content.substring(0, 150) + '...',
        content,
        tags,
        published,
        cover_image: coverImage,
        published_at: isEditing ? undefined : new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      const res = await fetch('/api/posts', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isEditing ? { ...payload, slug: editSlug } : payload),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || '保存失败')
      }

      alert(isEditing ? '更新成功！' : '发布成功！')
      router.push('/admin/posts')
    } catch (error: any) {
      setSaveError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/posts" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{isEditing ? '编辑文章' : '写文章'}</h1>
        </div>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? '保存中...' : (isEditing ? '保存修改' : '发布文章')}
        </button>
      </div>

      {saveError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-sm">{saveError}</div>
      )}

      <div className="space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">标题 *</label>
          <input type="text" value={title} onChange={e => handleTitleChange(e.target.value)}
            placeholder="文章标题"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-lg font-semibold placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white" />
        </div>

        {/* Slug */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">链接标识 (slug) *</label>
          <input type="text" value={slug} onChange={e => setSlug(e.target.value)}
            placeholder="my-first-post"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white" />
        </div>

        {/* Cover Image */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">封面图</label>
          <div className="flex items-center gap-3">
            {coverImage ? (
              <div className="relative">
                <img src={coverImage} alt="cover" className="w-32 h-20 object-cover rounded-xl border border-slate-200 dark:border-slate-700" />
                <button onClick={() => setCoverImage('')} className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs hover:bg-red-600">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <label className="flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm cursor-pointer hover:border-slate-400 dark:hover:border-slate-500 transition-colors">
                <ImageIcon className="w-4 h-4" />
                {uploading ? '上传中...' : '上传封面图'}
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
              </label>
            )}
          </div>
        </div>

        {/* Excerpt */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">摘要</label>
          <textarea value={excerpt} onChange={e => setExcerpt(e.target.value)}
            placeholder="简短描述（可选，不填自动截取正文）"
            rows={2}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 resize-none text-sm placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white" />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">标签</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm">
                {tag}
                <button onClick={() => removeTag(tag)} className="hover:text-slate-900 dark:hover:text-white"><X className="w-3 h-3" /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input type="text" value={newTag} onChange={e => setNewTag(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
              placeholder="添加标签，按回车确认"
              className="flex-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white" />
            <button onClick={addTag} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">正文 (Markdown) *</label>
          <textarea value={content} onChange={e => setContent(e.target.value)}
            placeholder="# 标题\n\n开始写作吧... 支持 Markdown 语法"
            rows={20}
            className="w-full px-4 py-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm leading-relaxed resize-y placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white" />
        </div>

        {/* Published toggle */}
        <div className="flex items-center gap-3">
          <button onClick={() => setPublished(!published)}
            className={`relative w-14 h-8 rounded-full transition-colors ${published ? 'bg-slate-900 dark:bg-white' : 'bg-slate-300 dark:bg-slate-700'}`}>
            <div className={`absolute top-1 w-6 h-6 rounded-full bg-white dark:bg-slate-900 shadow-md transition-transform ${published ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{published ? '立即发布' : '保存为草稿'}</span>
        </div>
      </div>
    </div>
  )
}
