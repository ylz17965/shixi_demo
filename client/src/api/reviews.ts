import http from './request'
import type { PaginatedData } from './request'

export interface Review {
  id: number
  appointmentId: number
  patientId: number
  doctorId: number
  rating: number
  comment?: string
  createdAt: string
  patient?: { user: { name: string; avatarUrl?: string } }
}

export const reviewApi = {
  create: (data: { appointmentId: number; doctorId: number; rating: number; comment?: string }) =>
    http.post<Review>('/reviews', data),
  byDoctor: (doctorId: number, params?: { page?: number; limit?: number }) =>
    http.get<PaginatedData<Review>>(`/reviews/doctor/${doctorId}`, { params }),
  rating: (doctorId: number) => http.get<{ average: number; total: number }>(`/reviews/doctor/${doctorId}/rating`),
}
