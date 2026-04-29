import http from './request'

export interface Department {
  id: number
  name: string
  nameEn: string
  description?: string
  descriptionEn?: string
  iconUrl?: string
  isActive: boolean
}

export const departmentApi = {
  list: () => http.get<Department[]>('/departments'),
  byId: (id: number) => http.get<Department>(`/departments/${id}`),
  create: (data: Partial<Department>) => http.post<Department>('/departments', data),
  update: (id: number, data: Partial<Department>) => http.patch<Department>(`/departments/${id}`, data),
  remove: (id: number) => http.delete(`/departments/${id}`),
}
