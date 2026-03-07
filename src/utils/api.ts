import request from './request'
import type { Article, Category, Tag, Comment, PaginatedList } from '@/types'

// 获取数据大盘统计
export const getDashboardStats = async () => {
  const [articles, categories, tags] = await Promise.all([
    request.get<PaginatedList<Article>>('/articles?pageSize=1'),
    request.get<Category[]>('/categories'),
    request.get<Tag[]>('/tags')
  ])
  
  return {
    articlesTotal: articles.total || 0,
    categoriesTotal: categories.length || 0,
    tagsTotal: tags.length || 0,
    visitors: 0, // 暂时无法获取，可移除或等待后端接口
  }
}

// 发布新文章
export const publishArticle = (data: {
  title: string
  content: string
  categoryId: number
  tags: string[]
}) => {
  return request.post<Article>('/articles', data)
}

// 获取分类列表
export const getCategories = () => request.get<Category[]>('/categories')

// 新建分类
export const createCategory = (name: string, desc: string = '') => {
  return request.post<Category>('/categories', { name, desc, sort: 0 })
}

// 删除分类
export const deleteCategory = (id: number) => {
  return request.delete(`/categories/${id}`)
}

// 获取评论列表
export const getComments = (articleId: number) => {
  return request.get<Comment[]>(`/articles/${articleId}/comments`)
}

// 发送新评论
export const submitComment = (articleId: number, data: { guestName: string; guestEmail: string; content: string }) => {
  return request.post<Comment>(`/articles/${articleId}/comments`, data)
}