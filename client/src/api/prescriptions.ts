import http from './request'
import type { PaginatedData } from './request'

export interface PrescriptionItem {
  id: number
  medicineName: string
  medicineNameEn?: string
  dosage: string
  frequency: string
  duration: string
  quantity: number
  notes?: string
}

export interface Prescription {
  id: number
  medicalRecordId: number
  patientId: number
  doctorId: number
  diagnosisSummary?: string
  notes?: string
  issuedAt: string
  isActive: boolean
  items: PrescriptionItem[]
  doctor?: { user: { name: string } }
}

export const prescriptionApi = {
  create: (data: { medicalRecordId?: number; patientId: number; diagnosisSummary?: string; notes?: string; items?: Partial<PrescriptionItem>[] }) =>
    http.post<Prescription>('/prescriptions', data),
  byPatient: (patientId: number, params?: { page?: number; limit?: number }) =>
    http.get<PaginatedData<Prescription>>(`/prescriptions/patient/${patientId}`, { params }),
  byId: (id: number) => http.get<Prescription>(`/prescriptions/${id}`),
  toggle: (id: number) => http.post<Prescription>(`/prescriptions/${id}/toggle`),
}
