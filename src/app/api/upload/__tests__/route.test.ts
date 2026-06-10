import { describe, it, expect, beforeEach, vi } from 'vitest'
import { POST } from '../route'

const ADMIN_PASSWORD = 'blog-admin-2025'

function buildMultipartBody(fields: { name: string; filename?: string; contentType?: string; data: Buffer }[], boundary: string): Buffer {
  const parts: Buffer[] = []
  for (const field of fields) {
    let header = `--${boundary}\r\nContent-Disposition: form-data; name="${field.name}"`
    if (field.filename) {
      header += `; filename="${field.filename}"`
    }
    if (field.contentType) {
      header += `\r\nContent-Type: ${field.contentType}`
    }
    header += '\r\n\r\n'
    parts.push(Buffer.from(header, 'utf-8'))
    parts.push(field.data)
    parts.push(Buffer.from('\r\n', 'utf-8'))
  }
  parts.push(Buffer.from(`--${boundary}--\r\n`, 'utf-8'))
  return Buffer.concat(parts)
}

describe('UPLOAD API', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD
  })

  it('uploads file with valid password', async () => {
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW'
    const body = buildMultipartBody([
      {
        name: 'file',
        filename: 'test.png',
        contentType: 'image/png',
        data: Buffer.from('fake-image-data'),
      },
    ], boundary)

    const req = new Request('http://localhost/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'x-admin-password': ADMIN_PASSWORD,
      },
      body: body as any,
    })
    const res = await POST(req as any)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.url).toMatch(/^\/uploads\//)
    expect(data.name).toBeDefined()
  })

  it('returns 401 for wrong password', async () => {
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW'
    const body = buildMultipartBody([
      {
        name: 'file',
        filename: 'test.png',
        contentType: 'image/png',
        data: Buffer.from('fake'),
      },
    ], boundary)

    const req = new Request('http://localhost/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'x-admin-password': 'wrong',
      },
      body: body as any,
    })
    const res = await POST(req as any)
    expect(res.status).toBe(401)
  })

  it('returns 401 for missing password', async () => {
    const req = new Request('http://localhost/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data; boundary=abc',
      },
      body: Buffer.from('') as any,
    })
    const res = await POST(req as any)
    expect(res.status).toBe(401)
  })

  it('returns 400 for non-multipart content type', async () => {
    const req = new Request('http://localhost/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': ADMIN_PASSWORD,
      },
      body: JSON.stringify({}),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(400)
  })

  it('returns 400 for missing boundary', async () => {
    const req = new Request('http://localhost/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data',
        'x-admin-password': ADMIN_PASSWORD,
      },
      body: Buffer.from('') as any,
    })
    const res = await POST(req as any)
    expect(res.status).toBe(400)
  })

  it('returns 400 when no file found in multipart', async () => {
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW'
    const body = buildMultipartBody([
      {
        name: 'text',
        data: Buffer.from('some text'),
      },
    ], boundary)

    const req = new Request('http://localhost/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'x-admin-password': ADMIN_PASSWORD,
      },
      body: body as any,
    })
    const res = await POST(req as any)
    expect(res.status).toBe(400)
  })
})
