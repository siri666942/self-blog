'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard, FileText, Tags, ImageIcon, User, PenLine,
  LogOut, ChevronRight, Menu, X
} from 'lucide-react'

const ADMIN_PASSWORD_KEY = 'blog_admin_pwd'

const navItems = [
  { href: '/admin', label: '仪表盘', icon: LayoutDashboard },
  { href: '/admin/posts', label: '文章管理', icon: FileText },
  { href: '/admin/write', label: '写文章', icon: PenLine },
  { href: '/admin/tags', label: '标签管理', icon: Tags },
  { href: '/admin/gallery', label: '画廊管理', icon: ImageIcon },
  { href: '/admin/profile', label: '个人资料', icon: User },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [auth, setAuth] = useState(false)
  const [pwd, setPwd] = useState('')
  const [err, setErr] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(ADMIN_PASSWORD_KEY)
    if (saved) {
      setPwd(saved)
      setAuth(true)
      ;(window as any).__ADMIN_PASSWORD = saved
    }
  }, [])

  const login = async () => {
    if (!pwd.trim()) { setErr('请输入密码'); return }
    setErr('')
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd }),
      })
      if (!res.ok) {
        setErr('密码错误')
        return
      }
    } catch {
      setErr('验证失败，请重试')
      return
    }
    localStorage.setItem(ADMIN_PASSWORD_KEY, pwd)
    ;(window as any).__ADMIN_PASSWORD = pwd
    setAuth(true)
    setErr('')
  }

  const logout = () => {
    localStorage.removeItem(ADMIN_PASSWORD_KEY)
    delete (window as any).__ADMIN_PASSWORD
    setAuth(false)
    setPwd('')
    router.push('/')
  }

  if (!auth) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-slate-900 dark:bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <LogOut className="w-6 h-6 text-white dark:text-slate-900 rotate-180" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">管理员登录</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">输入密码进入后台</p>
            </div>
            <div className="space-y-3">
              <input
                type="password" value={pwd}
                onChange={e => { setPwd(e.target.value); setErr('') }}
                onKeyDown={e => e.key === 'Enter' && login()}
                placeholder="管理员密码"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 placeholder:text-slate-400"
              />
              {err && <p className="text-sm text-red-500">{err}</p>}
              <button onClick={login} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity">
                进入后台
              </button>
            </div>
            <p className="mt-4 text-center text-xs text-slate-400">默认密码: blog-admin-2025</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 fixed h-full">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-slate-100 flex items-center justify-center">
              <PenLine className="w-4 h-4 text-white dark:text-slate-900" />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">管理后台</span>
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon
            const active = item.href === '/admin'
              ? pathname === '/admin'
              : pathname === item.href || pathname?.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
                {active && <ChevronRight className="w-4 h-4 ml-auto" />}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <button onClick={logout} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors w-full">
            <LogOut className="w-4 h-4" />
            退出登录
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-14 flex items-center px-4">
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 -ml-2 text-slate-600 dark:text-slate-400">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        <span className="ml-3 font-bold text-slate-900 dark:text-white">管理后台</span>
      </div>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)}>
          <div className="w-64 h-full bg-white dark:bg-slate-900 p-4 pt-16" onClick={e => e.stopPropagation()}>
            <nav className="space-y-1">
              {navItems.map(item => {
                const Icon = item.icon
                const active = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button onClick={logout} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 w-full">
                <LogOut className="w-4 h-4" /> 退出登录
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-6xl">
          {children}
        </div>
      </main>
    </div>
  )
}
