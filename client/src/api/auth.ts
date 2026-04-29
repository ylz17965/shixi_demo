import http from './request'

export interface LoginDto {
  email: string
  password: string
}

export interface RegisterDto {
  name: string
  email: string
  password: string
  phone?: string
  role?: 'patient' | 'doctor'
}

export const authApi = {
  login: (data: LoginDto) => http.post<any>('/auth/login', data),
  register: (data: RegisterDto) => http.post<any>('/auth/register', data),
}
