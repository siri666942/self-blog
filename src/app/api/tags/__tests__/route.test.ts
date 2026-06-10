import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GET, POST, PUT, DELETE } from '../route'
import * as fileStore from '@/lib/file-store'

const ADMIN_PASSWORD = 'blog-admin-2025'

describe('TAGS API', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD
  })

  describe('GET', () => {
    it('returns all tags', async () => {
      await fileStore.createFileTag({ name: 'Tech', color: '#000' })
      const req = new Request('http://localhost/api/tags')
      const res = await GET(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(Array.isArray(data)).toBe(true)
      expect(data.length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('POST', () => {
    it('creates tag with valid password', async () => {
      const req = new Request('http://localhost/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          name: 'New Tag',
          color: '#ff0000',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(201)
      const data = await res.json()
      expect(data.name).toBe('New Tag')
      expect(data.id).toBeDefined()
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: 'wrong',
          name: 'New Tag',
          color: '#000',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing name', async () => {
      const req = new Request('http://localhost/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          color: '#000',
        }),
      })
      const res = await POST(req as any)
      expect(res.status).toBe(400)
    })
  })

  describe('PUT', () => {
    it('updates tag with valid password', async () => {
      const tag = await fileStore.createFileTag({ name: 'Old', color: '#000' })
      const req = new Request('http://localhost/api/tags', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          id: tag.id,
          name: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.name).toBe('Updated')
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/tags', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: 'wrong',
          id: '1',
          name: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing id', async () => {
      const req = new Request('http://localhost/api/tags', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          name: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(400)
    })

    it('returns 404 for non-existent tag', async () => {
      const req = new Request('http://localhost/api/tags', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          id: 'non-existent',
          name: 'Updated',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(404)
    })
  })

  describe('DELETE', () => {
    it('deletes tag with valid password', async () => {
      const tag = await fileStore.createFileTag({ name: 'ToDelete', color: '#000' })
      const req = new Request(`http://localhost/api/tags?id=${tag.id}&password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.success).toBe(true)
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/tags?id=1&password=wrong', {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 400 for missing id', async () => {
      const req = new Request(`http://localhost/api/tags?password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(400)
    })

    it('returns 404 for non-existent tag', async () => {
      const req = new Request(`http://localhost/api/tags?id=non-existent&password=${ADMIN_PASSWORD}`, {
        method: 'DELETE',
      })
      const res = await DELETE(req as any)
      expect(res.status).toBe(404)
    })
  })
})
