import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GET, POST, PUT, DELETE } from '../route'
import * as fileStore from '@/lib/file-store'

const ADMIN_PASSWORD = 'blog-admin-2025'

describe('GALLERY API', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD
  })

  describe('GET', () => {
    it('returns all gallery items', async () => {
      await fileStore.createFileGalleryItem({ src: '/a.jpg', title: 'A', desc: '', order: 0 })
      const req = new Request('http://localhost/api/gallery')
      const res = await GET(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(Array.isArray(data)).toBe(true)
      expect(data.length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('POST', () => {
    it('creates gallery item with valid password', async () => {
      const req = new Request('http://localhost/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          src: '/uploads/test.jpg',
          title: 'Test Image',
          desc: 'A test image',
          order: 1,
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(201)
      const data = await res.json()
      expect(data.title).toBe('Test Image')
      expect(data.id).toBeDefined()
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: 'wrong',
          src: '/a.jpg',
          title: 'A',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing src', async () => {
      const req = new Request('http://localhost/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          title: 'A',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(400)
    })

    it('returns 400 for missing title', async () => {
      const req = new Request('http://localhost/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          src: '/a.jpg',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(400)
    })
  })

  describe('PUT', () => {
    it('updates gallery item with valid password', async () => {
      const item = await fileStore.createFileGalleryItem({ src: '/a.jpg', title: 'Old', desc: '', order: 0 })
      const req = new Request('http://localhost/api/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          id: item.id,
          title: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.title).toBe('Updated')
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: 'wrong',
          id: '1',
          title: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing id', async () => {
      const req = new Request('http://localhost/api/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          title: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(400)
    })

    it('returns 404 for non-existent item', async () => {
      const req = new Request('http://localhost/api/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          id: 'non-existent',
          title: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(404)
    })
  })

  describe('DELETE', () => {
    it('deletes gallery item with valid password', async () => {
      const item = await fileStore.createFileGalleryItem({ src: '/a.jpg', title: 'Del', desc: '', order: 0 })
      const req = new Request(`http://localhost/api/gallery?id=${item.id}&password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.success).toBe(true)
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/gallery?id=1&password=wrong', {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing id', async () => {
      const req = new Request(`http://localhost/api/gallery?password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(400)
    })

    it('returns 404 for non-existent item', async () => {
      const req = new Request(`http://localhost/api/gallery?id=non-existent&password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(404)
    })
  })
})
