import { Package } from 'lucide-react'
import { useSave } from '@/shared/api/useSave'
import { useConfirm } from '@/shared/hooks/useConfirm'
import { Modal, QueryState, StatusBadge } from '@/shared/ui'
import type { VendorBatch } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { deactivateBatch } from '../api'
import { usePart } from '../queries'

export function BatchesModal({ partId, onClose }: { partId: string; onClose: () => void }) {
  const { data: part, isLoading, error, refetch } = usePart(partId)
  const { confirm, ConfirmDialog } = useConfirm()
  const deactivate = useSave({
    mutationFn: (batchId: string) => deactivateBatch(partId, batchId),
    invalidates: ['parts', 'reports'],
    success: 'Batch deactivated',
  })

  const confirmDeactivate = async (batch: VendorBatch) => {
    const confirmed = await confirm({
      title: 'Deactivate batch?',
      message: `Deactivate the batch from "${batch.vendorName}"? The remaining stock of ${batch.stock} will no longer count toward total stock.`,
      danger: true,
    })
    if (confirmed) deactivate.mutate(batch._id)
  }

  return (
    <>
      <Modal open onClose={onClose} title={part ? `Batches — ${part.partNumber}` : 'Batches'} wide>
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={part?.vendorBatches.length === 0}
          emptyIcon={<Package size={26} />}
          emptyText="No batches yet"
        >
          <div className="space-y-3">
            {part?.vendorBatches.map(batch => (
              <div key={batch._id} className="border border-border rounded-xl p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-brand-ink">{batch.vendorName}</div>
                    <div className="text-xs text-muted">
                      Stock: {batch.stock} · ₹{batch.sellingPrice}
                    </div>
                  </div>
                  {batch.isActive ? (
                    <button
                      type="button"
                      className="btn-danger px-2 py-1 text-[10px]"
                      disabled={deactivate.isPending}
                      onClick={() => confirmDeactivate(batch)}
                    >
                      Deactivate
                    </button>
                  ) : (
                    <StatusBadge status="Inactive" />
                  )}
                </div>
                <div className="text-xs text-subtle mt-2">Purchased at {fmtDate(batch.purchasedAt)}</div>
              </div>
            ))}
          </div>
        </QueryState>
      </Modal>
      {ConfirmDialog}
    </>
  )
}
