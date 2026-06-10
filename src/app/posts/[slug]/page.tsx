'use client'

import { useEffect, useState, ReactNode } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { ArrowLeft, Calendar, Tag, Copy, Check } from 'lucide-react'
import { Post } from '@/types'
import { getPostBySlug } from '@/lib/supabase'
import Header from '@/components/Header'
import Prism from 'prismjs'
import 'prismjs/themes/prism-tomorrow.css'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-css'
import 'prismjs/components/prism-jsx'

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  
  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  return (
    <button
      onClick={handleCopy}
      className="absolute top-3 right-3 p-1.5 rounded-md bg-slate-800/80 text-slate-300 
                 hover:bg-slate-700 hover:text-white transition-colors"
      title="复制"
    >
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
    </button>
  )
}

function getCodeFromChildren(children: ReactNode): string {
  if (typeof children === 'string') return children
  if (Array.isArray(children)) {
    return children.map(c => getCodeFromChildren(c)).join('')
  }
  if (children && typeof children === 'object' && 'props' in children) {
    return getCodeFromChildren((children as any).props.children)
  }
  return ''
}

export default function PostPage() {
  const params = useParams()
  const slug = params.slug as string
  
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    getPostBySlug(slug)
      .then(setPost)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (post) Prism.highlightAll()
  }, [post])

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950">
        <Header />
        <div className="text-center py-40 text-slate-400">加载中...</div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950">
        <Header />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">404</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">这篇文章不存在或已被删除</p>
          <Link 
            href="/" 
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium
                       inline-flex items-center gap-2 hover:bg-slate-800 transition-colors dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            <ArrowLeft className="w-4 h-4" />
            返回首页
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Header />
      
      <article className="mx-auto max-w-3xl px-6 py-12">
        {/* 返回 */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-sm text-slate-500 
                     hover:text-slate-900 transition-colors mb-8 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </Link>

        {/* 标签 */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag) => (
              <span 
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full 
                           bg-slate-50 text-slate-600 text-sm dark:bg-slate-800 dark:text-slate-400"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* 标题 */}
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
          {post.title}
        </h1>

        {/* 元信息 */}
        <div className="flex items-center gap-4 text-sm text-slate-400 mb-12 pb-8 border-b border-slate-100 dark:border-slate-800">
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {format(new Date(post.published_at), 'yyyy年M月d日', { locale: zhCN })}
          </span>
        </div>

        {/* 内容 */}
        <div className="prose-custom">
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            components={{
              pre({ children }) {
                const code = getCodeFromChildren(children)
                return (
                  <div className="relative">
                    <CopyButton code={code} />
                    <pre className="!mt-0">{children}</pre>
                  </div>
                )
              }
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>

        {/* 底部 */}
        <div className="mt-16 pt-8 border-t border-slate-100 dark:border-slate-800 text-center">
          <Link 
            href="/" 
            className="text-sm text-slate-500 hover:text-slate-900 transition-colors dark:text-slate-400 dark:hover:text-white"
          >
            ← 返回首页
          </Link>
        </div>
      </article>
    </div>
  )
}
