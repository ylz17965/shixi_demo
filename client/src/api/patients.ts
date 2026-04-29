import http from './request'

export interface Patient {
  id: number
  userId: number
  dateOfBirth?: string
  gender?: string
  bloodType?: string
  allergies?: string
  medicalHistory?: string
  emergencyContact?: string
  emergencyPhone?: string
  user: { id: number; name: string; email: string; phone?: string; avatarUrl?: string }
}

export const patientApi = {
  me: () => http.get<Patient>('/patients/me'),
  updateMe: (data: Partial<Patient>) => http.patch<Patient>('/patients/me', data),
  byId: (id: number) => http.get<Patient>(`/patients/${id}`),
}
