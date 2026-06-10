import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GET, PUT } from '../route'

const ADMIN_PASSWORD = 'blog-admin-2025'

describe('PROFILE API', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD
  })

  describe('GET', () => {
    it('returns profile data', async () => {
      const req = new Request('http://localhost/api/profile')
      const res = await GET(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.nickname).toBeDefined()
      expect(data.bio).toBeDefined()
    })
  })

  describe('PUT', () => {
    it('updates profile with valid password', async () => {
      const req = new Request('http://localhost/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ADMIN_PASSWORD,
          nickname: 'New Nickname',
          bio: 'New bio',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.nickname).toBe('New Nickname')
      expect(data.bio).toBe('New bio')
    })

    it('returns 401 for wrong password', async () => {
      const req = new Request('http://localhost/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: 'wrong',
          nickname: 'New',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(401)
    })

    it('returns 401 for missing password', async () => {
      const req = new Request('http://localhost/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: 'New',
        }),
      })
      const res = await PUT(req as any)
      expect(res.status).toBe(401)
    })
  })
})
