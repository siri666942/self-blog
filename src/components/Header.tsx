'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PenLine, Moon, Sun, ImageIcon } from 'lucide-react'
import { useTheme } from '@/components/ThemeProvider'
import { Profile } from '@/lib/file-store'

export default function Header() {
  const { theme, toggleTheme } = useTheme()
  const [profile, setProfile] = useState<Profile>({
    nickname: 'My Blog',
    avatar: '/images/gallery-2.jpg',
    bio: '记录技术、生活与思考。',
    title: 'My Blog',
    subtitle: '记录技术、生活与思考。',
  })

  useEffect(() => {
    fetch('/api/profile')
      .then(r => r.json())
      .then(data => {
        if (data && typeof data === 'object') setProfile(prev => ({ ...prev, ...data }))
      })
      .catch(() => {})
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 text-xl font-bold text-slate-900 tracking-tight dark:text-white">
            <img 
              src={profile.avatar} 
              alt="avatar" 
              className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
            <span>{profile.nickname}</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link 
              href="/" 
              className="px-3 py-2 text-sm font-medium text-slate-600 
                         hover:text-slate-900 transition-colors dark:text-slate-400 dark:hover:text-white"
            >
              首页
            </Link>
            <Link 
              href="/tags" 
              className="px-3 py-2 text-sm font-medium text-slate-600 
                         hover:text-slate-900 transition-colors dark:text-slate-400 dark:hover:text-white"
            >
              标签
            </Link>
            <Link 
              href="/gallery" 
              className="px-3 py-2 text-sm font-medium text-slate-600 
                         hover:text-slate-900 transition-colors dark:text-slate-400 dark:hover:text-white"
            >
              画廊
            </Link>
            <button
              onClick={toggleTheme}
              className="ml-1 p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 
                         transition-colors dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
              aria-label="切换主题"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <Link 
              href="/admin" 
              className="ml-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium 
                         flex items-center gap-1.5 hover:bg-slate-800 transition-colors dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              <PenLine className="w-4 h-4" />
              <span>管理后台</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
