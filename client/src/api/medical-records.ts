import http from './request'
import type { PaginatedData } from './request'

export interface MedicalRecord {
  id: number
  patientId: number
  doctorId: number
  appointmentId?: number
  diagnosis: string
  symptoms?: string
  treatmentPlan?: string
  doctorNotes?: string
  createdAt: string
  doctor?: { user: { name: string } }
}

export const medicalRecordApi = {
  create: (data: { patientId: number; appointmentId?: number; diagnosis: string; symptoms?: string; treatmentPlan?: string; doctorNotes?: string }) =>
    http.post<MedicalRecord>('/medical-records', data),
  byPatient: (patientId: number, params?: { page?: number; limit?: number }) =>
    http.get<PaginatedData<MedicalRecord>>(`/medical-records/patient/${patientId}`, { params }),
  byId: (id: number) => http.get<MedicalRecord>(`/medical-records/${id}`),
  update: (id: number, data: Partial<MedicalRecord>) => http.patch<MedicalRecord>(`/medical-records/${id}`, data),
}
