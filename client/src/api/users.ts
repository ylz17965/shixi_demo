import http from './request'
import type { PaginatedData } from './request'

export interface User {
  id: number
  name: string
  email: string
  phone?: string
  role: string
  avatarUrl?: string
  lang: string
  isActive: boolean
}

export const userApi = {
  list: (params?: { page?: number; limit?: number }) =>
    http.get<PaginatedData<User>>('/users', { params }),
  byId: (id: number) => http.get<User>(`/users/${id}`),
  update: (id: number, data: Partial<User>) => http.patch<User>(`/users/${id}`, data),
  remove: (id: number) => http.delete(`/users/${id}`),
}
