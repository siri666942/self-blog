'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Tag } from 'lucide-react'
import Header from '@/components/Header'
import { getPosts } from '@/lib/supabase'
import { Post } from '@/types'

export default function TagsPage() {
  const [tagMap, setTagMap] = useState<Record<string, Post[]>>({})

  useEffect(() => {
    getPosts().then(posts => {
      const map: Record<string, Post[]> = {}
      posts.forEach(post => {
        post.tags?.forEach(tag => {
          if (!map[tag]) map[tag] = []
          map[tag].push(post)
        })
      })
      setTagMap(map)
    })
  }, [])

  const tags = Object.entries(tagMap).sort((a, b) => b[1].length - a[1].length)
  const maxCount = tags.length > 0 ? tags[0][1].length : 0

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Header />

      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors mb-8 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </Link>

        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">标签</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-12">共 {tags.length} 个标签</p>

        {/* Tag Cloud */}
        <div className="flex flex-wrap gap-3 mb-16">
          {tags.map(([tag, posts]) => {
            const count = posts.length
            const size = maxCount > 1 
              ? 0.75 + (count / maxCount) * 0.75 
              : 1
            return (
              <Link
                key={tag}
                href={`/tags/${tag}`}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 
                           bg-slate-100 text-slate-700 hover:bg-slate-200 
                           dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700
                           transition-all duration-300 hover:scale-105"
                style={{ fontSize: `${size}rem` }}
              >
                <Tag className="w-3.5 h-3.5" />
                {tag}
                <span className="text-xs opacity-60">{count}</span>
              </Link>
            )
          })}
        </div>

        <div className="space-y-10">
          {tags.map(([tag, posts]) => (
            <div key={tag}>
              <div className="flex items-center gap-2 mb-4">
                <Tag className="w-4 h-4 text-slate-400" />
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{tag}</h2>
                <span className="text-sm text-slate-400">({posts.length} 篇)</span>
              </div>
              <div className="space-y-3 ml-6">
                {posts.map(post => (
                  <Link
                    key={post.id}
                    href={`/posts/${post.slug}`}
                    className="block text-slate-600 hover:text-slate-900 transition-colors dark:text-slate-400 dark:hover:text-white"
                  >
                    {post.title}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
