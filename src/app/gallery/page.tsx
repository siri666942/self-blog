'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/Header'
import { GalleryItem, getFileGallery } from '@/lib/file-store'

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/gallery')
      .then(r => r.json())
      .then(data => {
        setItems(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Header />

      {/* Hero */}
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/images/gallery-1.jpg)' }}
        />
        <div className="absolute inset-0 bg-slate-900/60" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8 py-32 sm:py-40 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">画廊</h1>
          <p className="mt-6 text-lg leading-8 text-slate-300 max-w-2xl mx-auto">收集喜欢的图像与视觉碎片。</p>
        </div>
      </div>

      {/* Masonry Grid */}
      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-16">
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" /></div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 text-slate-400 dark:text-slate-500">暂无图片</div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {items.map((img) => (
              <div
                key={img.id}
                className="break-inside-avoid group cursor-pointer"
                onClick={() => setSelected(img.src)}
              >
                <div className="relative rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={img.src}
                    alt={img.title}
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <h3 className="text-white font-semibold">{img.title}</h3>
                    <p className="text-white/80 text-sm">{img.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelected(null)}
        >
          <img src={selected} alt="gallery" className="max-w-full max-h-[90vh] object-contain rounded-lg" />
          <button className="absolute top-4 right-4 text-white/80 hover:text-white text-2xl" onClick={() => setSelected(null)}>✕</button>
        </div>
      )}

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <p>© {new Date().getFullYear()} My Blog. Built with Next.js + Tailwind.</p>
      </footer>
    </div>
  )
}
