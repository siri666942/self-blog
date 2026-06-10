// types/index.ts

export interface Post {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string
  cover_image?: string
  tags: string[]
  published_at: string
  updated_at: string
  views_count: number
  published: boolean
}

export interface Tag {
  id: string
  name: string
  color: string
  count?: number
}

export type DopamineColor = 
  | 'pink' 
  | 'yellow' 
  | 'blue' 
  | 'green' 
  | 'purple' 
  | 'orange'
