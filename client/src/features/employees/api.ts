import { http, qs } from '@/shared/api/http'
import type { Employee } from '@/shared/types'

export interface UserInput {
  name?: string
  email?: string
  phone?: string
  role?: string
  branch?: string | null
  password?: string
}

export const listUsers = (params: { role?: string; branch?: string } = {}) =>
  http.get<{ users: Employee[] }>(`/users${qs(params)}`).then(d => d.users)

export const getUser = (id: string) => http.get<{ user: Employee }>(`/users/${id}`).then(d => d.user)

export const createUser = (input: UserInput) => http.post<{ user: Employee }>('/users', input)

export const updateUser = (id: string, input: UserInput) => http.patch<{ user: Employee }>(`/users/${id}`, input)

export const activateUser = (id: string) => http.patch<{ message: string }>(`/users/${id}/activate`)

export const deactivateUser = (id: string) => http.patch<{ message: string }>(`/users/${id}/deactivate`)

export const removeUser = (id: string) => http.del<{ message: string }>(`/users/${id}`)

export const resetUserPassword = (id: string, newPassword: string) =>
  http.post<{ message: string }>(`/users/${id}/reset-password`, { newPassword })
