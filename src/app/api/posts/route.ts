import { NextRequest, NextResponse } from 'next/server'
import {
  getAllFilePosts,
  createFilePost,
  updateFilePost,
  deleteFilePost,
  getFilePostBySlugAdmin,
} from '@/lib/file-store'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'blog-admin-2025'

function checkAuth(body: any) {
  return body?.password === ADMIN_PASSWORD
}

// GET - list all posts (admin sees all including drafts, public sees published)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const admin = searchParams.get('admin') === 'true'
    const posts = admin ? await getAllFilePosts() : await getAllFilePosts() // both return all for now, frontend filters
    return NextResponse.json(posts)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// POST - create post
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (!checkAuth(body)) {
      return NextResponse.json({ error: '密码错误' }, { status: 401 })
    }
    const { password, ...postData } = body

    if (!postData.title || !postData.slug || !postData.content) {
      return NextResponse.json({ error: '标题、slug 和内容必填' }, { status: 400 })
    }

    const post = await createFilePost(postData)
    return NextResponse.json(post, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// PUT - update post
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    if (!checkAuth(body)) {
      return NextResponse.json({ error: '密码错误' }, { status: 401 })
    }
    const { password, slug, ...updates } = body

    if (!slug) {
      return NextResponse.json({ error: '缺少 slug' }, { status: 400 })
    }

    const post = await updateFilePost(slug, updates)
    if (!post) {
      return NextResponse.json({ error: '文章不存在' }, { status: 404 })
    }
    return NextResponse.json(post)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// DELETE - delete post
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get('slug')
    const password = searchParams.get('password')

    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: '密码错误' }, { status: 401 })
    }
    if (!slug) {
      return NextResponse.json({ error: '缺少 slug' }, { status: 400 })
    }

    const success = await deleteFilePost(slug)
    if (!success) {
      return NextResponse.json({ error: '文章不存在' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
