import { promises as fs } from 'fs'
import path from 'path'
import { Post } from '@/types'

const DATA_FILE = path.join(process.cwd(), 'data', 'posts.json')

interface DataStore {
  posts: Post[]
}

async function ensureDataFile(): Promise<void> {
  try {
    await fs.access(DATA_FILE)
  } catch {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true })
    await fs.writeFile(DATA_FILE, JSON.stringify({ posts: [] }, null, 2))
  }
}

async function readData(): Promise<DataStore> {
  await ensureDataFile()
  const content = await fs.readFile(DATA_FILE, 'utf-8')
  return JSON.parse(content)
}

async function writeData(data: DataStore): Promise<void> {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2))
}

export async function getFilePosts(): Promise<Post[]> {
  const data = await readData()
  return data.posts
    .filter(p => p.published)
    .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
}

export async function getAllFilePosts(): Promise<Post[]> {
  const data = await readData()
  return data.posts.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
}

export async function getFilePostBySlug(slug: string): Promise<Post | null> {
  const data = await readData()
  return data.posts.find(p => p.slug === slug && p.published) || null
}

export async function createFilePost(post: Omit<Post, 'id' | 'views_count'>): Promise<Post> {
  const data = await readData()
  const newPost: Post = {
    ...post,
    id: Date.now().toString(),
    views_count: 0,
  }
  data.posts.unshift(newPost)
  await writeData(data)
  return newPost
}

export async function updateFilePost(slug: string, updates: Partial<Post>): Promise<Post | null> {
  const data = await readData()
  const index = data.posts.findIndex(p => p.slug === slug)
  if (index === -1) return null
  data.posts[index] = { ...data.posts[index], ...updates, updated_at: new Date().toISOString() }
  await writeData(data)
  return data.posts[index]
}

export async function deleteFilePost(slug: string): Promise<boolean> {
  const data = await readData()
  const initialLen = data.posts.length
  data.posts = data.posts.filter(p => p.slug !== slug)
  await writeData(data)
  return data.posts.length < initialLen
}
