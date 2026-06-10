import { promises as fs } from 'fs'
import path from 'path'
import { Post, Tag } from '@/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const POSTS_FILE = path.join(DATA_DIR, 'posts.json')
const TAGS_FILE = path.join(DATA_DIR, 'tags.json')
const GALLERY_FILE = path.join(DATA_DIR, 'gallery.json')
const PROFILE_FILE = path.join(DATA_DIR, 'profile.json')
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads')

// ============= HELPERS =============

async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true })
}

async function ensureDataFile(filePath: string, defaultContent: any): Promise<void> {
  try {
    await fs.access(filePath)
  } catch {
    await ensureDir(path.dirname(filePath))
    await fs.writeFile(filePath, JSON.stringify(defaultContent, null, 2))
  }
}

async function readJson<T>(filePath: string, defaultVal: T): Promise<T> {
  await ensureDataFile(filePath, defaultVal)
  const content = await fs.readFile(filePath, 'utf-8')
  return JSON.parse(content)
}

async function writeJson(filePath: string, data: any): Promise<void> {
  await ensureDir(path.dirname(filePath))
  await fs.writeFile(filePath, JSON.stringify(data, null, 2))
}

export async function saveUpload(fileName: string, buffer: Buffer): Promise<string> {
  await ensureDir(UPLOADS_DIR)
  const filePath = path.join(UPLOADS_DIR, fileName)
  await fs.writeFile(filePath, buffer)
  return '/uploads/' + fileName
}

export async function deleteUpload(urlPath: string): Promise<void> {
  if (!urlPath.startsWith('/uploads/')) return
  const fileName = urlPath.replace('/uploads/', '')
  const filePath = path.join(UPLOADS_DIR, fileName)
  try {
    await fs.unlink(filePath)
  } catch {
    // ignore
  }
}

// ============= POSTS =============

interface PostsData { posts: Post[] }

export async function getFilePosts(): Promise<Post[]> {
  const data = await readJson<PostsData>(POSTS_FILE, { posts: [] })
  return (data.posts || [])
    .filter(p => p.published)
    .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
}

export async function getAllFilePosts(): Promise<Post[]> {
  const data = await readJson<PostsData>(POSTS_FILE, { posts: [] })
  return (data.posts || []).sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
}

export async function getFilePostBySlug(slug: string): Promise<Post | null> {
  const data = await readJson<PostsData>(POSTS_FILE, { posts: [] })
  return data.posts?.find(p => p.slug === slug && p.published) || null
}

export async function getFilePostBySlugAdmin(slug: string): Promise<Post | null> {
  const data = await readJson<PostsData>(POSTS_FILE, { posts: [] })
  return data.posts?.find(p => p.slug === slug) || null
}

export async function createFilePost(post: Omit<Post, 'id' | 'views_count'>): Promise<Post> {
  const data = await readJson<PostsData>(POSTS_FILE, { posts: [] })
  const newPost: Post = {
    ...post,
    id: Date.now().toString(),
    views_count: 0,
  }
  data.posts.unshift(newPost)
  await writeJson(POSTS_FILE, data)
  return newPost
}

export async function updateFilePost(slug: string, updates: Partial<Post>): Promise<Post | null> {
  const data = await readJson<PostsData>(POSTS_FILE, { posts: [] })
  const index = data.posts.findIndex(p => p.slug === slug)
  if (index === -1) return null
  data.posts[index] = { ...data.posts[index], ...updates, updated_at: new Date().toISOString() }
  await writeJson(POSTS_FILE, data)
  return data.posts[index]
}

export async function deleteFilePost(slug: string): Promise<boolean> {
  const data = await readJson<PostsData>(POSTS_FILE, { posts: [] })
  const initialLen = data.posts.length
  data.posts = data.posts.filter(p => p.slug !== slug)
  await writeJson(POSTS_FILE, data)
  return data.posts.length < initialLen
}

// ============= TAGS =============

interface TagsData { tags: Tag[] }

export async function getFileTags(): Promise<Tag[]> {
  const data = await readJson<TagsData>(TAGS_FILE, { tags: [] })
  return (data.tags || []).sort((a, b) => a.name.localeCompare(b.name))
}

export async function createFileTag(tag: Omit<Tag, 'id'>): Promise<Tag> {
  const data = await readJson<TagsData>(TAGS_FILE, { tags: [] })
  const newTag: Tag = { ...tag, id: Date.now().toString() }
  data.tags.push(newTag)
  await writeJson(TAGS_FILE, data)
  return newTag
}

export async function updateFileTag(id: string, updates: Partial<Tag>): Promise<Tag | null> {
  const data = await readJson<TagsData>(TAGS_FILE, { tags: [] })
  const index = data.tags.findIndex(t => t.id === id)
  if (index === -1) return null
  data.tags[index] = { ...data.tags[index], ...updates }
  await writeJson(TAGS_FILE, data)
  return data.tags[index]
}

export async function deleteFileTag(id: string): Promise<boolean> {
  const data = await readJson<TagsData>(TAGS_FILE, { tags: [] })
  const initialLen = data.tags.length
  data.tags = data.tags.filter(t => t.id !== id)
  await writeJson(TAGS_FILE, data)
  return data.tags.length < initialLen
}

// ============= GALLERY =============

export interface GalleryItem {
  id: string
  src: string
  title: string
  desc: string
  order: number
}

interface GalleryData { items: GalleryItem[] }

export async function getFileGallery(): Promise<GalleryItem[]> {
  const data = await readJson<GalleryData>(GALLERY_FILE, { items: [] })
  return (data.items || []).sort((a, b) => (a.order || 0) - (b.order || 0))
}

export async function createFileGalleryItem(item: Omit<GalleryItem, 'id'>): Promise<GalleryItem> {
  const data = await readJson<GalleryData>(GALLERY_FILE, { items: [] })
  const newItem: GalleryItem = { ...item, id: Date.now().toString() }
  data.items.push(newItem)
  await writeJson(GALLERY_FILE, data)
  return newItem
}

export async function updateFileGalleryItem(id: string, updates: Partial<GalleryItem>): Promise<GalleryItem | null> {
  const data = await readJson<GalleryData>(GALLERY_FILE, { items: [] })
  const index = data.items.findIndex(i => i.id === id)
  if (index === -1) return null
  data.items[index] = { ...data.items[index], ...updates }
  await writeJson(GALLERY_FILE, data)
  return data.items[index]
}

export async function deleteFileGalleryItem(id: string): Promise<boolean> {
  const data = await readJson<GalleryData>(GALLERY_FILE, { items: [] })
  const item = data.items.find(i => i.id === id)
  if (item) await deleteUpload(item.src)
  const initialLen = data.items.length
  data.items = data.items.filter(i => i.id !== id)
  await writeJson(GALLERY_FILE, data)
  return data.items.length < initialLen
}

// ============= PROFILE =============

export interface Profile {
  nickname: string
  avatar: string
  bio: string
  title: string
  subtitle: string
}

const DEFAULT_PROFILE: Profile = {
  nickname: 'My Blog',
  avatar: '/images/gallery-2.jpg',
  bio: '记录技术、生活与思考。',
  title: 'My Blog',
  subtitle: '记录技术、生活与思考。',
}

export async function getFileProfile(): Promise<Profile> {
  const data = await readJson<Profile>(PROFILE_FILE, DEFAULT_PROFILE)
  return { ...DEFAULT_PROFILE, ...data }
}

export async function updateFileProfile(updates: Partial<Profile>): Promise<Profile> {
  const current = await getFileProfile()
  const updated = { ...current, ...updates }
  await writeJson(PROFILE_FILE, updated)
  return updated
}
