'use client'

import { useState, useEffect } from 'react'
import { GalleryItem } from '@/lib/file-store'
import {
  Upload, Trash2, GripVertical, Pencil, Check, X,
  ImageIcon, AlertTriangle, ArrowUp, ArrowDown
} from 'lucide-react'

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deleteModal, setDeleteModal] = useState<GalleryItem | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [toast, setToast] = useState('')

  const getPassword = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('blog_admin_pwd') || ''
    }
    return ''
  }

  const load = () => {
    fetch('/api/gallery')
      .then(r => r.json())
      .then(data => { setItems(Array.isArray(data) ? data : []); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      if (data.url) {
        const maxOrder = items.length > 0 ? Math.max(...items.map(i => i.order)) : -1
        const createRes = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: getPassword(), src: data.url, title: file.name.split('.')[0], desc: '', order: maxOrder + 1 }),
        })
        if (createRes.ok) { load(); showToast('图片已添加') }
      }
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const doDelete = async () => {
    if (!deleteModal) return
    const res = await fetch(`/api/gallery?id=${deleteModal.id}&password=${encodeURIComponent(getPassword())}`, { method: 'DELETE' })
    if (res.ok) { setDeleteModal(null); load(); showToast('已删除') }
  }

  const updateItem = async (id: string, updates: Partial<GalleryItem>) => {
    const res = await fetch('/api/gallery', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: getPassword(), id, ...updates }),
    })
    if (res.ok) { setEditing(null); load(); showToast('已更新') }
  }

  const moveItem = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= items.length) return
    const newItems = [...items]
    const [moved] = newItems.splice(index, 1)
    newItems.splice(newIndex, 0, moved)
    // Update orders
    for (let i = 0; i < newItems.length; i++) {
      await fetch('/api/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: getPassword(), id: newItems[i].id, order: i }),
      })
    }
    load()
  }

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" /></div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">画廊管理</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">共 {items.length} 张图片</p>
      </div>

      {/* Upload */}
      <label className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 cursor-pointer hover:border-slate-400 dark:hover:border-slate-500 transition-colors">
        <Upload className="w-5 h-5" />
        <span className="text-sm font-medium">{uploading ? '上传中...' : '点击上传图片到画廊'}</span>
        <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
      </label>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, index) => (
          <div key={item.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden group">
            <div className="relative aspect-[4/3]">
              <img src={item.src} alt={item.title} className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => moveItem(index, 'up')} disabled={index === 0} className="p-1.5 rounded-lg bg-black/50 text-white hover:bg-black/70 disabled:opacity-30">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => moveItem(index, 'down')} disabled={index === items.length - 1} className="p-1.5 rounded-lg bg-black/50 text-white hover:bg-black/70 disabled:opacity-30">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setDeleteModal(item)} className="p-1.5 rounded-lg bg-red-500/80 text-white hover:bg-red-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="p-3">
              {editing === item.id ? (
                <div className="space-y-2">
                  <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)}
                    placeholder="标题" className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
                  <input type="text" value={editDesc} onChange={e => setEditDesc(e.target.value)}
                    placeholder="描述" className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
                  <div className="flex gap-1">
                    <button onClick={() => updateItem(item.id, { title: editTitle, desc: editDesc })} className="p-1 rounded hover:bg-green-50 text-green-600"><Check className="w-4 h-4" /></button>
                    <button onClick={() => setEditing(null)} className="p-1 rounded hover:bg-slate-100 text-slate-500"><X className="w-4 h-4" /></button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-slate-900 dark:text-white truncate">{item.title || '未命名'}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{item.desc || '无描述'}</p>
                  </div>
                  <button onClick={() => { setEditing(item.id); setEditTitle(item.title); setEditDesc(item.desc) }}
                    className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 ml-2 shrink-0">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <div className="text-center py-16 text-slate-400 dark:text-slate-500">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">暂无图片，点击上方上传</p>
        </div>
      )}

      {/* Delete modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-red-600" /></div>
              <div><h3 className="font-semibold text-slate-900 dark:text-white">确认删除</h3><p className="text-sm text-slate-500 dark:text-slate-400">图片将被永久删除</p></div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModal(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">取消</button>
              <button onClick={doDelete} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700">删除</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className="fixed bottom-6 right-6 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-lg text-sm font-medium">{toast}</div>}
    </div>
  )
}
