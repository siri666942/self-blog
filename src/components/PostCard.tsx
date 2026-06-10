'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { Post } from '@/types'
import { ArrowUpRight } from 'lucide-react'

interface PostCardProps {
  post: Post
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <article className="group relative flex flex-col rounded-2xl bg-white dark:bg-slate-900 
                        border border-slate-100 dark:border-slate-800 
                        p-6 transition-all duration-300 
                        hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/50 
                        dark:hover:shadow-slate-900/50">
      <div className="flex items-center gap-x-4 text-xs mb-4">
        <time dateTime={post.published_at} className="text-slate-500 dark:text-slate-400">
          {format(new Date(post.published_at), 'yyyy-MM-dd', { locale: zhCN })}
        </time>
        {post.tags?.map((tag) => (
          <span
            key={tag}
            className="relative z-10 rounded-full bg-slate-50 px-3 py-1.5 font-medium text-slate-600 
                       hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
          >
            {tag}
          </span>
        ))}
      </div>
      
      <h3 className="text-xl font-semibold leading-7 text-slate-900 
                     group-hover:text-slate-700 dark:text-white dark:group-hover:text-slate-300
                     transition-colors">
        <Link href={`/posts/${post.slug}`} className="flex items-start gap-2">
          {post.title}
          <ArrowUpRight className="w-4 h-4 mt-1 opacity-0 group-hover:opacity-100 
                                   transition-opacity text-slate-400 shrink-0" />
        </Link>
      </h3>
      
      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
        {post.excerpt}
      </p>
      
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Link 
          href={`/posts/${post.slug}`}
          className="text-sm font-medium text-slate-900 dark:text-white 
                     flex items-center gap-1 group/link"
        >
          阅读全文
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-0.5 
                                   group-hover/link:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  )
}
