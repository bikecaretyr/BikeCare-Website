import { Package, Warehouse } from 'lucide-react'
import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { BranchSelect } from '@/features/branches'
import { ShelvesModal } from '@/features/shelves'
import { usePagedList } from '@/shared/api/usePagedList'
import { Pagination, QueryState, SearchInput } from '@/shared/ui'
import { listParts } from '../api'
import { PartList } from './PartList'

export function PartsTab() {
  const { isGlobal, isEmployee, canManage } = useAccess()
  const [search, setSearch] = useState('')
  const [lowStock, setLowStock] = useState(false)
  const [branch, setBranch] = useState('')
  const [managingShelves, setManagingShelves] = useState(false)
  const parts = usePagedList(['parts', 'page'], listParts, { search, lowStock, branch })
  const filtered = !!(search || lowStock || branch)

  return (
    <div className="space-y-3">
      <div className={'card flex flex-wrap gap-2 p-3'}>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search part, brand or shelf..."
          className="flex-1 basis-56"
        />
        {!isEmployee && (
          <select
            className="input w-auto"
            aria-label="Stock level"
            value={lowStock ? 'low' : ''}
            onChange={e => setLowStock(e.target.value === 'low')}
          >
            <option value="">All stock</option>
            <option value="low">Low stock only</option>
          </select>
        )}
        {isGlobal && (
          <div className="w-full sm:w-48">
            <BranchSelect value={branch} onChange={setBranch} allLabel="All branches" />
          </div>
        )}
        {canManage && (
          <button type="button" className="btn-outline" onClick={() => setManagingShelves(true)}>
            <Warehouse size={16} aria-hidden />
            Shelves
          </button>
        )}
      </div>

      <QueryState
        isLoading={parts.isLoading}
        error={parts.error}
        onRetry={parts.refetch}
        isEmpty={parts.rows.length === 0}
        emptyIcon={<Package size={26} />}
        emptyText={filtered ? 'No matching parts' : 'No parts yet'}
      >
        <PartList parts={parts.rows} />
        <Pagination page={parts.page} pages={parts.pages} total={parts.total} onPage={parts.setPage} />
      </QueryState>

      {managingShelves && <ShelvesModal initialBranch={branch} onClose={() => setManagingShelves(false)} />}
    </div>
  )
}
