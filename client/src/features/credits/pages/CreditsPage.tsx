import { useState } from 'react'
import { usePagedList } from '@/shared/api/usePagedList'
import { Pagination, QueryState, SearchInput, StatCard } from '@/shared/ui'
import type { CreditRow } from '@/shared/types'
import { fmtMoney } from '@/shared/utils/format'
import { listCredits } from '../api'
import { CollectCredit } from '../components/CollectCredit'
import { CreditList } from '../components/CreditList'

export function CreditsPage() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<CreditRow | null>(null)
  const list = usePagedList(['credits'], listCredits, { search })
  const summary = list.data?.summary

  return (
    <div className="space-y-4 max-w-4xl">
      <h1 className="page-title">💳 Credit Manager</h1>
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon="💸"
          label="Outstanding"
          value={summary ? fmtMoney(summary.outstanding) : '—'}
          color="text-red-400"
        />
        <StatCard icon="📋" label="Unpaid Bills" value={summary?.count ?? '—'} color="text-purple-400" />
      </div>
      <SearchInput value={search} onChange={setSearch} placeholder="Search number, customer, phone, vehicle..." />
      <QueryState
        isLoading={list.isLoading}
        error={list.error}
        onRetry={list.refetch}
        isEmpty={list.rows.length === 0}
        emptyIcon="✅"
        emptyText={search ? 'No matching bills' : 'No outstanding credits!'}
      >
        <CreditList rows={list.rows} onCollect={setSelected} />
        <Pagination page={list.page} pages={list.pages} total={list.total} onPage={list.setPage} />
      </QueryState>
      {selected && <CollectCredit row={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
