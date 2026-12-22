import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const usePublicServices = () => useQuery({ queryKey: ['services', 'public'], queryFn: api.listPublicServices })

export const usePublicBranches = () => useQuery({ queryKey: ['branches', 'public'], queryFn: api.listPublicBranches })
