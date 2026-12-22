import { http, qs } from '@/shared/api/http'
import type { ApprovalRequest, ApprovalRequestedBy } from '@/shared/types'

type RawRequest = Record<string, unknown>

// The server sends requestedBy as a user or as a bare ID; screens always get an object
function normalizeRequestedBy(raw: unknown): ApprovalRequestedBy {
  if (!raw) return { name: 'Unknown', role: '' }
  if (typeof raw === 'string') return { _id: raw, name: raw.slice(-6), role: '' }
  const r = raw as Record<string, unknown>
  return {
    _id: (r._id as string) || '',
    name: (r.name as string) || 'Unknown',
    role: (r.role as string) || '',
  }
}

function normalizeApproval(r: RawRequest): ApprovalRequest {
  return {
    ...(r as unknown as ApprovalRequest),
    requestedBy: normalizeRequestedBy(r.requestedBy),
    createdAt: (r.createdAt as string) || new Date().toISOString(),
  }
}

const read = (path: string) => http.get<{ requests: RawRequest[] }>(path).then(d => d.requests.map(normalizeApproval))

export const listApprovals = (params: { status?: string; branch?: string } = {}) => read(`/approvals${qs(params)}`)

export const listMyApprovals = (status?: string) => read(`/approvals/my${qs({ status })}`)

export const getApproval = (id: string) =>
  http.get<{ request: RawRequest }>(`/approvals/${id}`).then(d => normalizeApproval(d.request))

export const countPendingApprovals = () => http.get<{ count: number }>('/approvals/count').then(d => d.count)

export const reviewApproval = (id: string, action: 'approve' | 'reject', note?: string) =>
  http.post<{ message: string }>(`/approvals/${id}/review`, { action, note })
