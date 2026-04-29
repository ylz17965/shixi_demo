import http from './request'
import type { PaginatedData } from './request'

export interface Appointment {
  id: number
  patientId: number
  doctorId: number
  departmentId: number
  appointmentDate: string
  startTime: string
  status: string
  chiefComplaint?: string
  notes?: string
  cancellationReason?: string
  patient?: { user: { name: string } }
  doctor?: { user: { name: string }; departments?: { department: { name: string } }[] }
  department?: { name: string }
}

export const appointmentApi = {
  create: (data: { doctorId: number; departmentId: number; appointmentDate: string; startTime: string; chiefComplaint?: string }) =>
    http.post<Appointment>('/appointments', data),
  my: () => http.get<Appointment[]>('/appointments/my'),
  list: (params?: { page?: number; limit?: number }) =>
    http.get<PaginatedData<Appointment>>('/appointments', { params }),
  byId: (id: number) => http.get<Appointment>(`/appointments/${id}`),
  update: (id: number, data: Partial<Appointment>) => http.patch<Appointment>(`/appointments/${id}`, data),
  cancel: (id: number, data?: { reason?: string }) => http.patch<Appointment>(`/appointments/${id}/cancel`, data),
}
