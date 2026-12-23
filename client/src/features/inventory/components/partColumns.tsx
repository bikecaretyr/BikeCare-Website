import type { ReactNode } from 'react'
import type { Part } from '@/shared/types'
import { BatchBadges } from './BatchBadges'
import { branchName, isLowStock } from './stock'

export function partColumns(showBranch: boolean, actions: (part: Part) => ReactNode) {
  return [
    {
      header: 'Part No / Name',
      cell: (part: Part) => (
        <>
          <div className="font-heading font-bold text-brand-ink text-sm">{part.partNumber}</div>
          <div className="text-xs text-muted">{part.partName}</div>
        </>
      ),
    },
    { header: 'Brand', className: 'text-muted text-xs', cell: (part: Part) => part.brand || '—' },
    {
      header: 'Shelf',
      className: 'text-xs font-semibold text-muted',
      cell: (part: Part) => part.shelf || '—',
    },
    ...(showBranch ? [{ header: 'Branch', className: 'text-xs text-muted', cell: branchName }] : []),
    {
      header: 'Total Stock',
      cell: (part: Part) => (
        <span className={isLowStock(part) ? 'text-danger font-bold' : 'text-fg'}>
          {part.totalStock}
          {isLowStock(part) && <span className="ml-1 badge bg-danger/10 text-danger text-[10px]">LOW</span>}
        </span>
      ),
    },
    { header: 'Vendors', cell: (part: Part) => <BatchBadges part={part} /> },
    { header: 'Min', className: 'text-muted', cell: (part: Part) => part.minStock },
    { header: 'Actions', cell: actions },
  ]
}
