import http from './request'
import type { PaginatedData } from './request'

export interface Notification {
  id: number
  userId: number
  title: string
  titleEn?: string
  content?: string
  contentEn?: string
  type: string
  isRead: boolean
  createdAt: string
}

export const notificationApi = {
  create: (data: { title: string; titleEn?: string; content?: string; contentEn?: string; type: string }) =>
    http.post<Notification>('/notifications', data),
  my: (params?: { page?: number; limit?: number }) =>
    http.get<PaginatedData<Notification>>('/notifications/my', { params }),
  unreadCount: () => http.get<{ count: number }>('/notifications/unread-count'),
  markRead: (id: number) => http.patch(`/notifications/${id}/read`),
  markAllRead: () => http.patch('/notifications/read-all'),
}
