import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useAuditLogs = (params: api.AuditListParams = {}) =>
  useQuery({ queryKey: ['audit', 'list', params], queryFn: () => api.listAuditLogs(params) })
