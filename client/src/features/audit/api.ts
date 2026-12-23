import { http, qs } from '@/shared/api/http'
import { toPage, type ListParams } from '@/shared/api/paged'
import type { AuditLog, Paged } from '@/shared/types'

export interface AuditListParams extends ListParams {
  actor?: string
  action?: string
  severity?: string
}

export const listAuditLogs = (params: AuditListParams = {}) =>
  http.get<Paged<'logs', AuditLog>>(`/superadmin/audit${qs(params)}`).then(d => toPage(d, 'logs'))
