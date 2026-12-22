import { http } from '@/shared/api/http'
import type { Summary } from '@/shared/types'

export const getSummary = () => http.get<Summary>('/notifications/summary')

export const markAllRead = () => http.patch<{ message: string }>('/notifications/read')

export const markOneRead = (id: string) => http.patch<{ success: boolean }>(`/notifications/${id}`)
