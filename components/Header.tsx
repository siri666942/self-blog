'use client'

import Link from 'next/link'
import { PenLine } from 'lucide-react'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold text-slate-900 tracking-tight">
            My Blog
          </Link>

          <nav className="flex items-center gap-1">
            <Link 
              href="/" 
              className="px-3 py-2 text-sm font-medium text-slate-600 
                         hover:text-slate-900 transition-colors"
            >
              首页
            </Link>
            <Link 
              href="/tags" 
              className="px-3 py-2 text-sm font-medium text-slate-600 
                         hover:text-slate-900 transition-colors"
            >
              标签
            </Link>
            <Link 
              href="/admin" 
              className="ml-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium 
                         flex items-center gap-1.5 hover:bg-slate-800 transition-colors"
            >
              <PenLine className="w-4 h-4" />
              <span>写文章</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
