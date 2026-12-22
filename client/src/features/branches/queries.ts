import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useBranches = () => useQuery({ queryKey: ['branches', 'list'], queryFn: api.listBranches })

export const useBranch = (id?: string) =>
  useQuery({ queryKey: ['branches', 'detail', id], queryFn: () => api.getBranch(id!), enabled: !!id })
