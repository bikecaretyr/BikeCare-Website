import { http } from '@/shared/api/http'
import type { User } from '@/shared/types'

interface Session {
  accessToken: string
  user: User
}

const signIn = { auth: false }

export const login = (email: string, password: string) => http.post<Session>('/auth/login', { email, password }, signIn)

export const superAdminLogin = (username: string, password: string) =>
  http.post<Session>('/auth/superadmin', { username, password }, signIn)

export const getMe = () => http.get<{ user: User }>('/auth/me')

export const logout = () => http.post<{ message: string }>('/auth/logout')

export const changePassword = (input: { currentPassword: string; newPassword: string }) =>
  http.patch<{ message: string }>('/auth/password', input)
