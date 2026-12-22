import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useJobs = (params: api.JobListParams = {}) =>
  useQuery({ queryKey: ['jobs', 'list', params], queryFn: () => api.listJobs(params) })

export const useJob = (id?: string) =>
  useQuery({ queryKey: ['jobs', 'detail', id], queryFn: () => api.getJob(id!), enabled: !!id })
