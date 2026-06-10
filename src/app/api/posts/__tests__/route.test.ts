import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GET, POST, PUT, DELETE } from '../route'
import * as fileStore from '@/lib/file-store'

const ADMIN_PASSWORD = 'blog-admin-2025'

describe('POSTS API', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD
  })

  describe('GET', () => {
    it('returns all posts', async () => {
      await fileStore.createFilePost({
        title: 'Test Post',
        slug: 'test-post',
        content: 'content',
        excerpt: 'excerpt',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: true,
      })
      const req = new Request('http://localhost/api/posts?admin=true')
      const res = await GET(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(Array.isArray(data)).toBe(true)
      expect(data.length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('POST', () => {
    it('creates post with valid password and data', async () => {
      const req = new Request('http://localhost/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          title: 'New Post',
          slug: 'new-post',
          content: 'content',
          excerpt: 'excerpt',
          tags: ['tech'],
          published: true,
          cover_image: '',
          published_at: '2024-01-01T00:00:00.000Z',
          updated_at: '2024-01-01T00:00:00.000Z',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(201)
      const data = await res.json()
      expect(data.title).toBe('New Post')
      expect(data.id).toBeDefined()
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: 'wrong-password',
          title: 'New Post',
          slug: 'new-post',
          content: 'content',
          excerpt: 'excerpt',
          tags: [],
          published: true,
          published_at: '2024-01-01T00:00:00.000Z',
          updated_at: '2024-01-01T00:00:00.000Z',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(401)
      const data = await res.json()
      expect(data.error).toBe('密码错误')
    })

    it('returns 401 for missing password', async () => {
      const req = new Request('http://localhost/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'New Post',
          slug: 'new-post',
          content: 'content',
          excerpt: 'excerpt',
          tags: [],
          published: true,
          published_at: '2024-01-01T00:00:00.000Z',
          updated_at: '2024-01-01T00:00:00.000Z',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing required fields', async () => {
      const req = new Request('http://localhost/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          title: '',
          slug: '',
          content: '',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.error).toContain('必填')
    })
  })

  describe('PUT', () => {
    it('updates post with valid password', async () => {
      await fileStore.createFilePost({
        title: 'Original',
        slug: 'update-slug',
        content: 'c',
        excerpt: 'e',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: true,
      })
      const req = new Request('http://localhost/api/posts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          slug: 'update-slug',
          title: 'Updated Title',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.title).toBe('Updated Title')
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/posts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: 'wrong',
          slug: 'update-slug',
          title: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing slug', async () => {
      const req = new Request('http://localhost/api/posts', {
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

    it('returns 404 for non-existent post', async () => {
      const req = new Request('http://localhost/api/posts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          slug: 'non-existent',
          title: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(404)
    })
  })

  describe('DELETE', () => {
    it('deletes post with valid password', async () => {
      await fileStore.createFilePost({
        title: 'To Delete',
        slug: 'delete-slug',
        content: 'c',
        excerpt: 'e',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: true,
      })
      const req = new Request(`http://localhost/api/posts?slug=delete-slug&password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.success).toBe(true)
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/posts?slug=delete-slug&password=wrong', {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing slug', async () => {
      const req = new Request(`http://localhost/api/posts?password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(400)
    })

    it('returns 404 for non-existent post', async () => {
      const req = new Request(`http://localhost/api/posts?slug=non-existent&password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(404)
    })
  })
})
