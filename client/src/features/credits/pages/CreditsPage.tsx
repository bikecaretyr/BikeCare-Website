import { useEffect, useState, useCallback } from 'react'
import { CollectPaymentModal } from '@/features/billing'
import { listJobs, payJob } from '@/features/jobs'
import { useSave } from '@/shared/api/useSave'
import { Spinner, StatCard, Empty, toast } from '@/shared/ui'
import type { JobCard, Branch, PaymentInput } from '@/shared/types'
import { fmtDate, fmtMoney } from '@/shared/utils/format'

export function CreditsPage() {
  const [allJobs, setAllJobs] = useState<JobCard[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSel] = useState<JobCard | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setAllJobs((await listJobs({ payment: 'Credit', limit: 300 })).rows)
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed', 'error')
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    load()
  }, [load])

  const unpaid = allJobs.filter(j => (j.balanceAmount ?? 0) > 0)
  const total = unpaid.reduce((s, j) => s + (j.balanceAmount || 0), 0)

  const collect = useSave({
    mutationFn: (payment: PaymentInput) =>
      payJob(selected!._id, { ...payment, note: payment.note ?? 'Credit balance collected' }),
    invalidates: ['jobs', 'credits', 'reports'],
    success: 'Collected',
    onSuccess: () => {
      setSel(null)
      load()
    },
  })

  return (
    <div className="space-y-4 max-w-4xl">
      <h1 className="page-title">💳 Credit Manager</h1>
      <div className="grid grid-cols-3 gap-3">
        <StatCard icon="💸" label="Outstanding" value={fmtMoney(total)} color="text-red-400" />
        <StatCard icon="📋" label="Unpaid Bills" value={unpaid.length} color="text-purple-400" />
        <StatCard icon="✅" label="Collected" value={allJobs.length - unpaid.length} color="text-green-400" />
      </div>
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : unpaid.length === 0 ? (
        <Empty icon="✅" text="No outstanding credits!" />
      ) : (
        <div className="space-y-3">
          {unpaid.map(j => (
            <div key={j._id} className="card p-4 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="font-heading text-base font-bold text-amber">{j.vehicleNumber}</div>
                <div className="text-sm text-gray-200">
                  {j.customerName || '—'} {j.customerPhone ? `· ${j.customerPhone}` : ''}
                </div>
                <div className="text-xs text-gray-500">
                  {j.jobNo} · {(j.branch as Branch)?.name || '—'} · {fmtDate(j.serviceInDate)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-heading text-xl font-bold text-red-400">
                  ₹{(j.balanceAmount ?? 0).toLocaleString()}
                </div>
                <button className="btn-success mt-2 text-xs px-3 py-1.5" onClick={() => setSel(j)}>
                  Collect
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {selected && (
        <CollectPaymentModal
          title={`Collect Payment — ${selected.vehicleNumber}`}
          total={selected.totalAmount}
          paid={selected.paidAmount}
          balance={selected.balanceAmount}
          onCollect={collect.mutateAsync}
          onClose={() => setSel(null)}
        />
      )}
    </div>
  )
}
