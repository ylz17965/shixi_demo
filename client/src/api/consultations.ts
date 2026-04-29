import http from './request'
import type { PaginatedData } from './request'

export interface ChatMessage {
  id: number
  consultationId: number
  senderId: number
  type: string
  content?: string
  fileUrl?: string
  sentAt: string
  isRead: boolean
  sender: { id: number; name: string; role: string }
}

export interface Consultation {
  id: number
  appointmentId: number
  patientId: number
  doctorId: number
  type: string
  status: string
  roomId: string
  startedAt?: string
  endedAt?: string
}

export const consultationApi = {
  start: (appointmentId: number, data?: { type?: string }) =>
    http.post<Consultation>(`/consultations/start/${appointmentId}`, data),
  byId: (id: number) => http.get<Consultation>(`/consultations/${id}`),
  byAppointment: (appointmentId: number) => http.get<Consultation>(`/consultations/appointment/${appointmentId}`),
  messages: (id: number, params?: { page?: number; limit?: number }) =>
    http.get<PaginatedData<ChatMessage>>(`/consultations/${id}/messages`, { params }),
  sendMessage: (id: number, data: { content?: string; type?: string; fileUrl?: string }) =>
    http.post<ChatMessage>(`/consultations/${id}/messages`, data),
  updateStatus: (id: number, data: { status: string }) =>
    http.post<Consultation>(`/consultations/${id}/status`, data),
}
