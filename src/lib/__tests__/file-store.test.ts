import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import * as fs from 'fs/promises'
import * as path from 'path'

const TEST_DIR = '/tmp/test-blog-data'
const TEST_DATA_DIR = path.join(TEST_DIR, 'data')
const TEST_UPLOADS_DIR = path.join(TEST_DIR, 'public', 'uploads')

describe('file-store', () => {
  let fileStore: typeof import('../file-store')

  beforeEach(async () => {
    vi.resetModules()
    vi.spyOn(process, 'cwd').mockReturnValue(TEST_DIR)
    fileStore = await import('../file-store')
    await fs.mkdir(TEST_DATA_DIR, { recursive: true })
    await fs.mkdir(TEST_UPLOADS_DIR, { recursive: true })
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    try {
      await fs.rm(TEST_DIR, { recursive: true, force: true })
    } catch {
      // ignore
    }
  })

  // ============= POSTS =============

  describe('posts', () => {
    it('getFilePosts returns only published posts sorted by date', async () => {
      await fileStore.createFilePost({
        title: 'Published Post',
        slug: 'published-post',
        content: 'content',
        excerpt: 'excerpt',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: true,
      })
      await fileStore.createFilePost({
        title: 'Draft Post',
        slug: 'draft-post',
        content: 'content',
        excerpt: 'excerpt',
        tags: [],
        published_at: '2024-01-02T00:00:00.000Z',
        updated_at: '2024-01-02T00:00:00.000Z',
        published: false,
      })
      const posts = await fileStore.getFilePosts()
      expect(posts).toHaveLength(1)
      expect(posts[0].title).toBe('Published Post')
    })

    it('getAllFilePosts returns all posts including drafts', async () => {
      await fileStore.createFilePost({
        title: 'Published',
        slug: 'published',
        content: 'c',
        excerpt: 'e',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: true,
      })
      await fileStore.createFilePost({
        title: 'Draft',
        slug: 'draft',
        content: 'c',
        excerpt: 'e',
        tags: [],
        published_at: '2024-01-02T00:00:00.000Z',
        updated_at: '2024-01-02T00:00:00.000Z',
        published: false,
      })
      const posts = await fileStore.getAllFilePosts()
      expect(posts).toHaveLength(2)
    })

    it('getFilePostBySlug returns published post only', async () => {
      await fileStore.createFilePost({
        title: 'Draft',
        slug: 'draft-slug',
        content: 'c',
        excerpt: 'e',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: false,
      })
      expect(await fileStore.getFilePostBySlug('draft-slug')).toBeNull()
    })

    it('getFilePostBySlugAdmin returns any post by slug', async () => {
      await fileStore.createFilePost({
        title: 'Draft',
        slug: 'draft-slug',
        content: 'c',
        excerpt: 'e',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: false,
      })
      const post = await fileStore.getFilePostBySlugAdmin('draft-slug')
      expect(post).not.toBeNull()
      expect(post!.title).toBe('Draft')
    })

    it('createFilePost assigns id and views_count', async () => {
      const post = await fileStore.createFilePost({
        title: 'New Post',
        slug: 'new-post',
        content: 'c',
        excerpt: 'e',
        tags: ['tech'],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: true,
      })
      expect(post.id).toBeDefined()
      expect(post.views_count).toBe(0)
      expect(post.title).toBe('New Post')
    })

    it('updateFilePost updates fields and updated_at', async () => {
      await fileStore.createFilePost({
        title: 'Original',
        slug: 'original',
        content: 'c',
        excerpt: 'e',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: true,
      })
      const updated = await fileStore.updateFilePost('original', { title: 'Updated' })
      expect(updated).not.toBeNull()
      expect(updated!.title).toBe('Updated')
      expect(updated!.updated_at).not.toBe('2024-01-01T00:00:00.000Z')
    })

    it('updateFilePost returns null for non-existent slug', async () => {
      const result = await fileStore.updateFilePost('non-existent', { title: 'x' })
      expect(result).toBeNull()
    })

    it('deleteFilePost removes post and returns true', async () => {
      await fileStore.createFilePost({
        title: 'To Delete',
        slug: 'to-delete',
        content: 'c',
        excerpt: 'e',
        tags: [],
        published_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        published: true,
      })
      const result = await fileStore.deleteFilePost('to-delete')
      expect(result).toBe(true)
      expect(await fileStore.getFilePostBySlugAdmin('to-delete')).toBeNull()
    })

    it('deleteFilePost returns false for non-existent slug', async () => {
      const result = await fileStore.deleteFilePost('non-existent')
      expect(result).toBe(false)
    })
  })

  // ============= TAGS =============

  describe('tags', () => {
    it('getFileTags returns sorted tags', async () => {
      await fileStore.createFileTag({ name: 'Zebra', color: '#000' })
      await fileStore.createFileTag({ name: 'Apple', color: '#fff' })
      const tags = await fileStore.getFileTags()
      expect(tags).toHaveLength(2)
      expect(tags[0].name).toBe('Apple')
      expect(tags[1].name).toBe('Zebra')
    })

    it('createFileTag assigns id', async () => {
      const tag = await fileStore.createFileTag({ name: 'Tech', color: '#ff0000' })
      expect(tag.id).toBeDefined()
      expect(tag.name).toBe('Tech')
    })

    it('updateFileTag updates fields', async () => {
      const tag = await fileStore.createFileTag({ name: 'Old', color: '#000' })
      const updated = await fileStore.updateFileTag(tag.id, { name: 'New' })
      expect(updated).not.toBeNull()
      expect(updated!.name).toBe('New')
      expect(updated!.color).toBe('#000')
    })

    it('updateFileTag returns null for non-existent id', async () => {
      const result = await fileStore.updateFileTag('non-existent', { name: 'x' })
      expect(result).toBeNull()
    })

    it('deleteFileTag removes tag', async () => {
      const tag = await fileStore.createFileTag({ name: 'ToDelete', color: '#000' })
      const result = await fileStore.deleteFileTag(tag.id)
      expect(result).toBe(true)
      const tags = await fileStore.getFileTags()
      expect(tags).toHaveLength(0)
    })

    it('deleteFileTag returns false for non-existent id', async () => {
      const result = await fileStore.deleteFileTag('non-existent')
      expect(result).toBe(false)
    })
  })

  // ============= GALLERY =============

  describe('gallery', () => {
    it('getFileGallery returns items sorted by order', async () => {
      await fileStore.createFileGalleryItem({ src: '/a.jpg', title: 'A', desc: '', order: 2 })
      await fileStore.createFileGalleryItem({ src: '/b.jpg', title: 'B', desc: '', order: 1 })
      const items = await fileStore.getFileGallery()
      expect(items).toHaveLength(2)
      expect(items[0].title).toBe('B')
      expect(items[1].title).toBe('A')
    })

    it('createFileGalleryItem assigns id', async () => {
      const item = await fileStore.createFileGalleryItem({ src: '/x.jpg', title: 'X', desc: 'desc', order: 0 })
      expect(item.id).toBeDefined()
    })

    it('updateFileGalleryItem updates fields', async () => {
      const item = await fileStore.createFileGalleryItem({ src: '/x.jpg', title: 'X', desc: '', order: 0 })
      const updated = await fileStore.updateFileGalleryItem(item.id, { title: 'Y' })
      expect(updated).not.toBeNull()
      expect(updated!.title).toBe('Y')
    })

    it('updateFileGalleryItem returns null for non-existent id', async () => {
      const result = await fileStore.updateFileGalleryItem('non-existent', { title: 'x' })
      expect(result).toBeNull()
    })

    it('deleteFileGalleryItem removes item', async () => {
      const item = await fileStore.createFileGalleryItem({ src: '/del.jpg', title: 'Del', desc: '', order: 0 })
      const result = await fileStore.deleteFileGalleryItem(item.id)
      expect(result).toBe(true)
      const items = await fileStore.getFileGallery()
      expect(items).toHaveLength(0)
    })

    it('deleteFileGalleryItem returns false for non-existent id', async () => {
      const result = await fileStore.deleteFileGalleryItem('non-existent')
      expect(result).toBe(false)
    })
  })

  // ============= PROFILE =============

  describe('profile', () => {
    it('getFileProfile returns default profile when file does not exist', async () => {
      const profile = await fileStore.getFileProfile()
      expect(profile.nickname).toBe('My Blog')
      expect(profile.bio).toBe('记录技术、生活与思考。')
    })

    it('updateFileProfile updates fields', async () => {
      await fileStore.updateFileProfile({ nickname: 'New Name' })
      const profile = await fileStore.getFileProfile()
      expect(profile.nickname).toBe('New Name')
      expect(profile.bio).toBe('记录技术、生活与思考。')
    })

    it('updateFileProfile preserves defaults for missing fields', async () => {
      // Clean slate - write empty object then read back with defaults merged
      await fs.writeFile(
        path.join(TEST_DATA_DIR, 'profile.json'),
        JSON.stringify({})
      )
      const profile = await fileStore.getFileProfile()
      expect(profile.nickname).toBe('My Blog')
    })
  })

  // ============= UPLOADS =============

  describe('uploads', () => {
    it('saveUpload writes file and returns url', async () => {
      const buffer = Buffer.from('test image data')
      const url = await fileStore.saveUpload('test.png', buffer)
      expect(url).toBe('/uploads/test.png')
      const saved = await fs.readFile(path.join(TEST_UPLOADS_DIR, 'test.png'))
      expect(saved.toString()).toBe('test image data')
    })

    it('deleteUpload removes file', async () => {
      const buffer = Buffer.from('test')
      await fileStore.saveUpload('del.png', buffer)
      await fileStore.deleteUpload('/uploads/del.png')
      await expect(fs.access(path.join(TEST_UPLOADS_DIR, 'del.png'))).rejects.toThrow()
    })

    it('deleteUpload ignores non-upload paths', async () => {
      await expect(fileStore.deleteUpload('/etc/passwd')).resolves.toBeUndefined()
    })
  })
})
