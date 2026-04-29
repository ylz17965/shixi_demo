import http from './request'

export interface TimeSlot {
  id: number
  startTime: string
  endTime: string
  isBooked: boolean
}

export interface Schedule {
  id: number
  doctorId: number
  date: string
  isAvailable: boolean
  timeSlots: TimeSlot[]
}

export const scheduleApi = {
  create: (data: { date: string; timeSlots?: { startTime: string; endTime: string }[] }) =>
    http.post<Schedule>('/schedules', data),
  byDoctor: (doctorId: number, params?: { startDate?: string; endDate?: string }) =>
    http.get<Schedule[]>(`/schedules/doctor/${doctorId}`, { params }),
  byId: (id: number) => http.get<Schedule>(`/schedules/${id}`),
  remove: (id: number) => http.delete(`/schedules/${id}`),
}
