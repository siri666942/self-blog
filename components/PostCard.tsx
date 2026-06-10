'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { Post } from '@/types'

interface PostCardProps {
  post: Post
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <article className="flex flex-col items-start justify-between group">
      <div className="flex items-center gap-x-4 text-xs">
        <time dateTime={post.published_at} className="text-slate-500">
          {format(new Date(post.published_at), 'yyyy-MM-dd', { locale: zhCN })}
        </time>
        {post.tags?.map((tag) => (
          <span
            key={tag}
            className="relative z-10 rounded-full bg-slate-50 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="group relative max-w-xl">
        <h3 className="mt-3 text-lg font-semibold leading-6 text-slate-900 group-hover:text-primary-600">
          <Link href={`/posts/${post.slug}`}>
            <span className="absolute inset-0" />
            {post.title}
          </Link>
        </h3>
        <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-600">
          {post.excerpt}
        </p>
      </div>
    </article>
  )
}
