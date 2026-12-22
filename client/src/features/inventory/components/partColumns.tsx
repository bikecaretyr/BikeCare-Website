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
          <div className="font-heading font-bold text-amber text-sm">{part.partNumber}</div>
          <div className="text-xs text-gray-300">{part.partName}</div>
        </>
      ),
    },
    { header: 'Brand', className: 'text-gray-400 text-xs', cell: (part: Part) => part.brand || '—' },
    {
      header: 'Shelf',
      className: 'text-xs font-semibold text-gray-300',
      cell: (part: Part) => part.shelf || '—',
    },
    ...(showBranch ? [{ header: 'Branch', className: 'text-xs text-gray-400', cell: branchName }] : []),
    {
      header: 'Total Stock',
      cell: (part: Part) => (
        <span className={isLowStock(part) ? 'text-red-400 font-bold' : 'text-gray-100'}>
          {part.totalStock}
          {isLowStock(part) && <span className="ml-1 badge bg-red-500/10 text-red-400 text-[10px]">LOW</span>}
        </span>
      ),
    },
    { header: 'Vendors', cell: (part: Part) => <BatchBadges part={part} /> },
    { header: 'Min', className: 'text-gray-400', cell: (part: Part) => part.minStock },
    { header: 'Actions', cell: actions },
  ]
}
