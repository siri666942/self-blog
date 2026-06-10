'use client'

import { useEffect, useState } from 'react'
import { Post } from '@/types'
import { getPosts } from '@/lib/supabase'
import PostCard from '@/components/PostCard'
import Header from '@/components/Header'
import { Profile } from '@/lib/file-store'

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<Profile>({
    nickname: 'My Blog',
    avatar: '/images/gallery-2.jpg',
    bio: '记录技术、生活与思考。',
    title: 'My Blog',
    subtitle: '记录技术、生活与思考。',
  })

  useEffect(() => {
    getPosts()
      .then(setPosts)
      .catch(console.error)
      .finally(() => setLoading(false))

    fetch('/api/profile')
      .then(r => r.json())
      .then(data => {
        if (data && typeof data === 'object') setProfile(prev => ({ ...prev, ...data }))
      })
      .catch(() => {})
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Header />

      {/* Minimal Hero */}
      <section className="relative border-b border-slate-100 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 py-20 sm:py-24">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              {profile.title}
            </h1>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              {profile.subtitle}
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 lg:px-8 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl lg:max-w-4xl">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-5 w-5 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-slate-500 dark:text-slate-400">还没有文章</p>
            </div>
          ) : (
            <div className="space-y-12">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-100 dark:border-slate-800 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>© {new Date().getFullYear()} {profile.nickname}</p>
      </footer>
    </div>
  )
}
