// 通用 API 响应格式（与后端约定一致）
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

// 分页数据结构（后端 /articles?pageSize= 返回的格式）
export interface PaginatedList<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

// 分类
export interface Category {
  id: number
  name: string
  desc?: string
  sort?: number
  createdAt?: string
  updatedAt?: string
}

// 标签
export interface Tag {
  id: number
  name: string
  createdAt?: string
}

// 文章
export interface Article {
  id: number
  title: string
  content: string
  coverUrl?: string
  views: number
  categoryId: number
  category?: Category
  tags: Tag[]
  createdAt: string
  updatedAt: string
}

// 评论
export interface Comment {
  id: number
  guestName: string
  guestEmail?: string
  content: string
  articleId: number
  createdAt: string
}

// 音乐轨道（已在 musicStore 中有，但可移过来复用）
export interface Track {
  id: number
  title: string
  artist: string
  coverUrl: string
}