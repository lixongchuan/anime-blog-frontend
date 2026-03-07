import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import type { ApiResponse } from '@/types'

// 自定义实例类型，重写 request 方法使其返回 data 而非整个响应
interface CustomAxiosInstance extends AxiosInstance {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
}

const instance = axios.create({
  baseURL: '/api',
  timeout: 10000,
}) as CustomAxiosInstance

// 响应拦截器
instance.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<any>>) => {
    const res = response.data
    if (!res.success) {
      console.error('🔮 结界响应异常:', res.message)
      return Promise.reject(new Error(res.message || 'Error'))
    }
    return res.data as any
  },
  (error) => {
    console.error('🚀 传送门连接失败:', error)
    return Promise.reject(error)
  }
)

export default instance