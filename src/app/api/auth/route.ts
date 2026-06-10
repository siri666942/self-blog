import { NextRequest, NextResponse } from 'next/server'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'blog-admin-2025'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (body?.password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: '密码错误' }, { status: 401 })
    }
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: '密码错误' }, { status: 401 })
  }
}
