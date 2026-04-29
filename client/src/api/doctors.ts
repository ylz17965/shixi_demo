import http from './request'
import type { PaginatedData } from './request'

export interface Doctor {
  id: number
  userId: number
  licenseNumber: string
  qualification?: string
  biography?: string
  consultationFee: string
  yearsOfExperience?: number
  isAvailable: boolean
  user: { id: number; name: string; email: string; avatarUrl?: string }
  departments?: { department: { id: number; name: string } }[]
}

export const doctorApi = {
  list: (params?: { page?: number; limit?: number; departmentId?: number }) =>
    http.get<PaginatedData<Doctor>>('/doctors', { params }),
  byId: (id: number) => http.get<Doctor>(`/doctors/${id}`),
  me: () => http.get<Doctor>('/doctors/me'),
  updateMe: (data: Partial<Doctor>) => http.patch<Doctor>('/doctors/me', data),
  assignDepartments: (departmentIds: number[]) => http.post<Doctor>('/doctors/me/departments', { departmentIds }),
}
