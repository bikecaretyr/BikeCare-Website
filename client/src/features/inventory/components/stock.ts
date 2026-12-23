import type { Part } from '@/shared/types'

/** Batches that can still be sold from */
export const sellableBatches = (part: Part) => part.vendorBatches.filter(b => b.isActive && b.stock > 0)

/** The server's rule: a minimum of 0 means no warning */
export const isLowStock = (part: Part) => part.minStock > 0 && part.totalStock <= part.minStock

export const branchName = (part: Part) => (typeof part.branch === 'object' ? part.branch.name : '—')
