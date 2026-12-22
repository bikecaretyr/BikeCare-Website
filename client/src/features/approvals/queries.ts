import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useApprovals = (status?: string) =>
  useQuery({ queryKey: ['approvals', 'list', status], queryFn: () => api.listApprovals({ status }) })

export const useMyApprovals = (status?: string) =>
  useQuery({ queryKey: ['approvals', 'mine', status], queryFn: () => api.listMyApprovals(status) })

export const useApproval = (id?: string) =>
  useQuery({ queryKey: ['approvals', 'detail', id], queryFn: () => api.getApproval(id!), enabled: !!id })
