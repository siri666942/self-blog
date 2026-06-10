'use client'

import { useState, useEffect } from 'react'
import { Profile } from '@/lib/file-store'
import { User, ImageIcon, Save, Loader2, X } from 'lucide-react'

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<Profile>({
    nickname: 'My Blog',
    avatar: '/images/gallery-2.jpg',
    bio: '记录技术、生活与思考。',
    title: 'My Blog',
    subtitle: '记录技术、生活与思考。',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [uploading, setUploading] = useState(false)

  const password = typeof window !== 'undefined' ? localStorage.getItem('blog_admin_pwd') || '' : ''

  useEffect(() => {
    fetch('/api/profile')
      .then(r => r.json())
      .then(data => {
        if (data && typeof data === 'object') setProfile({ ...profile, ...data })
        setLoading(false)
      })
  }, [])

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const handleSave = async () => {
    setSaving(true)
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, ...profile }),
    })
    if (res.ok) showToast('资料已保存')
    else showToast('保存失败')
    setSaving(false)
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'x-admin-password': password },
        body: form,
      })
      const data = await res.json()
      if (data.url) {
        setProfile({ ...profile, avatar: data.url })
        showToast('头像已上传')
      }
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" /></div>
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">个人资料</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">设置博客展示信息</p>
      </div>

      {/* Avatar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 flex items-center gap-6">
        <div className="relative">
          <img src={profile.avatar} alt="avatar" className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700" />
          <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center cursor-pointer hover:opacity-90 shadow-sm">
            <ImageIcon className="w-3.5 h-3.5" />
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
        </div>
        <div>
          <p className="font-medium text-slate-900 dark:text-white">头像</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{uploading ? '上传中...' : '点击右下角更换头像'}</p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">昵称</label>
          <input type="text" value={profile.nickname}
            onChange={e => setProfile({ ...profile, nickname: e.target.value })}
            placeholder="显示在导航栏的名字"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white placeholder:text-slate-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">站点标题</label>
          <input type="text" value={profile.title}
            onChange={e => setProfile({ ...profile, title: e.target.value })}
            placeholder="首页大标题"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white placeholder:text-slate-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">站点副标题</label>
          <input type="text" value={profile.subtitle}
            onChange={e => setProfile({ ...profile, subtitle: e.target.value })}
            placeholder="首页副标题描述"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white placeholder:text-slate-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">个人简介</label>
          <textarea value={profile.bio}
            onChange={e => setProfile({ ...profile, bio: e.target.value })}
            placeholder="关于你的简短介绍"
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white placeholder:text-slate-400 resize-none" />
        </div>

        <button onClick={handleSave} disabled={saving}
          className="w-full py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? '保存中...' : '保存资料'}
        </button>
      </div>

      {/* Toast */}
      {toast && <div className="fixed bottom-6 right-6 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-lg text-sm font-medium">{toast}</div>}
    </div>
  )
}
