import { http } from '@/shared/api/http'
import type { Branch, GstDetails } from '@/shared/types'

export type BranchInput = Partial<Omit<Branch, '_id' | 'isActive' | 'gst'>>

export const listBranches = () => http.get<{ branches: Branch[] }>('/branches').then(d => d.branches)

export const getBranch = (id: string) => http.get<{ branch: Branch }>(`/branches/${id}`).then(d => d.branch)

export const createBranch = (input: BranchInput) => http.post<{ branch: Branch }>('/branches', input)

export const updateBranch = (id: string, input: BranchInput) => http.patch<{ branch: Branch }>(`/branches/${id}`, input)

export const updateBranchGst = (id: string, gst: GstDetails) =>
  http.patch<{ branch: Branch }>(`/branches/${id}/gst`, gst)

export const activateBranch = (id: string) => http.patch<{ message: string }>(`/branches/${id}/activate`)

export const deactivateBranch = (id: string) => http.patch<{ message: string }>(`/branches/${id}/deactivate`)

export const removeBranch = (id: string) => http.del<{ message: string }>(`/branches/${id}`)
