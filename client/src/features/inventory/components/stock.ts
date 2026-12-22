import type { Part } from '@/shared/types'

/** Batches that can still be sold from */
export const sellableBatches = (part: Part) => part.vendorBatches.filter(b => b.isActive && b.stock > 0)

export const isLowStock = (part: Part) => part.totalStock <= part.minStock

export const branchName = (part: Part) => (typeof part.branch === 'object' ? part.branch.name : '—')
