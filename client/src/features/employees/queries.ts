import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useUsers = (params: { role?: string; branch?: string } = {}) =>
  useQuery({ queryKey: ['users', 'list', params], queryFn: () => api.listUsers(params) })

export const useUser = (id?: string) =>
  useQuery({ queryKey: ['users', 'detail', id], queryFn: () => api.getUser(id!), enabled: !!id })
