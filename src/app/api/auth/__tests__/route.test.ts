import { describe, it, expect, beforeEach, vi } from 'vitest'
import { POST } from '../route'

const ADMIN_PASSWORD = 'blog-admin-2025'

describe('AUTH API', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD
  })

  it('returns 200 for correct password', async () => {
    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: ADMIN_PASSWORD }),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
  })

  it('returns 401 for wrong password', async () => {
    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'wrong-password' }),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('密码错误')
  })

  it('returns 401 for missing password', async () => {
    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(401)
  })

  it('returns 401 for empty password', async () => {
    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: '' }),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(401)
  })

  it('returns 401 for null password', async () => {
    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: null }),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(401)
  })
})
