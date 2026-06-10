'use client'

import { useState, useEffect } from 'react'
import { Tag } from '@/types'
import { Plus, Pencil, Trash2, Check, X, AlertTriangle } from 'lucide-react'

const COLORS = [
  { name: 'pink',   bg: 'bg-pink-100',   text: 'text-pink-700',   dot: 'bg-pink-500' },
  { name: 'yellow', bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  { name: 'blue',   bg: 'bg-blue-100',   text: 'text-blue-700',   dot: 'bg-blue-500' },
  { name: 'green',  bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-500' },
  { name: 'purple', bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500' },
  { name: 'orange', bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500' },
  { name: 'red',    bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-500' },
  { name: 'slate',  bg: 'bg-slate-100',   text: 'text-slate-700',   dot: 'bg-slate-500' },
]

export default function AdminTagsPage() {
  const [tags, setTags] = useState<Tag[]>([])
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('blue')
  const [editing, setEditing] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')
  const [deleteModal, setDeleteModal] = useState<Tag | null>(null)
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(true)

  const getPassword = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('blog_admin_pwd') || ''
    }
    return ''
  }

  const load = () => {
    fetch('/api/tags')
      .then(r => r.json())
      .then(data => { setTags(Array.isArray(data) ? data : []); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const create = async () => {
    if (!newName.trim()) return
    const res = await fetch('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: getPassword(), name: newName.trim(), color: newColor }),
    })
    if (res.ok) { setNewName(''); load(); showToast('标签已创建') }
  }

  const update = async (id: string) => {
    const res = await fetch('/api/tags', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: getPassword(), id, name: editName.trim(), color: editColor }),
    })
    if (res.ok) { setEditing(null); load(); showToast('标签已更新') }
  }

  const doDelete = async () => {
    if (!deleteModal) return
    const res = await fetch(`/api/tags?id=${deleteModal.id}&password=${encodeURIComponent(getPassword())}`, { method: 'DELETE' })
    if (res.ok) { setDeleteModal(null); load(); showToast('标签已删除') }
  }

  const colorInfo = (c: string) => COLORS.find(x => x.name === c) || COLORS[7]

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" /></div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">标签管理</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">共 {tags.length} 个标签</p>
      </div>

      {/* Create */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">新标签名称</label>
          <input type="text" value={newName} onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && create()}
            placeholder="输入标签名"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 text-slate-900 dark:text-white placeholder:text-slate-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">颜色</label>
          <div className="flex gap-1.5">
            {COLORS.map(c => (
              <button key={c.name} onClick={() => setNewColor(c.name)}
                className={`w-7 h-7 rounded-full ${c.dot} transition-transform ${newColor === c.name ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white scale-110' : 'hover:scale-105'}`} />
            ))}
          </div>
        </div>
        <button onClick={create} className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> 创建
        </button>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-slate-400">标签</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-slate-400">颜色</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-slate-400">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {tags.map(tag => {
                const c = colorInfo(tag.color)
                const isEdit = editing === tag.id
                return (
                  <tr key={tag.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3">
                      {isEdit ? (
                        <input type="text" value={editName} onChange={e => setEditName(e.target.value)}
                          className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-slate-900" />
                      ) : (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${c.bg} ${c.text}`}>
                          <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                          {tag.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEdit ? (
                        <div className="flex gap-1">
                          {COLORS.map(c2 => (
                            <button key={c2.name} onClick={() => setEditColor(c2.name)}
                              className={`w-5 h-5 rounded-full ${c2.dot} ${editColor === c2.name ? 'ring-2 ring-slate-900 dark:ring-white' : ''}`} />
                          ))}
                        </div>
                      ) : (
                        <span className={`w-4 h-4 rounded-full inline-block ${c.dot}`} />
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isEdit ? (
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => update(tag.id)} className="p-1.5 rounded-lg hover:bg-green-50 text-green-600"><Check className="w-4 h-4" /></button>
                          <button onClick={() => setEditing(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-4 h-4" /></button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => { setEditing(tag.id); setEditName(tag.name); setEditColor(tag.color) }}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setDeleteModal(tag)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-slate-500 dark:text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
              {tags.length === 0 && <tr><td colSpan={3} className="px-4 py-12 text-center text-slate-400">暂无标签</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-red-600" /></div>
              <div><h3 className="font-semibold text-slate-900 dark:text-white">确认删除</h3><p className="text-sm text-slate-500 dark:text-slate-400">标签「{deleteModal.name}」将被删除</p></div>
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
