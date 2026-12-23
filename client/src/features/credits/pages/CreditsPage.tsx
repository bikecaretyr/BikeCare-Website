import { CircleCheck, ReceiptText, Wallet } from 'lucide-react'
import { useState } from 'react'
import { usePagedList } from '@/shared/api/usePagedList'
import { PageHeader, Pagination, QueryState, SearchInput, StatCard } from '@/shared/ui'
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
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader title="Credit Manager" />
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<Wallet size={20} />}
          label="Outstanding"
          value={summary ? fmtMoney(summary.outstanding) : '—'}
          color="text-danger"
        />
        <StatCard
          icon={<ReceiptText size={20} />}
          label="Unpaid Bills"
          value={summary?.count ?? '—'}
          color="text-accent"
        />
      </div>
      <SearchInput value={search} onChange={setSearch} placeholder="Search number, customer, phone, vehicle..." />
      <QueryState
        isLoading={list.isLoading}
        error={list.error}
        onRetry={list.refetch}
        isEmpty={list.rows.length === 0}
        emptyIcon={<CircleCheck size={26} />}
        emptyText={search ? 'No matching bills' : 'No outstanding credits!'}
      >
        <CreditList rows={list.rows} onCollect={setSelected} />
        <Pagination page={list.page} pages={list.pages} total={list.total} onPage={list.setPage} />
      </QueryState>
      {selected && <CollectCredit row={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
