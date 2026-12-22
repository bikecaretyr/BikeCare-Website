import { Modal, QueryState } from '@/shared/ui'
import { useSale } from '../queries'
import { ReturnForm } from './ReturnForm'

interface ReturnModalProps {
  saleId: string
  onClose: () => void
  onReturned: (creditNoteId: string) => void
}

export function ReturnModal({ saleId, onClose, onReturned }: ReturnModalProps) {
  const { data, isLoading, error, refetch } = useSale(saleId)

  return (
    <Modal open onClose={onClose} title={`Return Items — ${data?.sale.saleNo ?? ''}`}>
      <QueryState isLoading={isLoading} error={data ? null : error} onRetry={refetch}>
        {data && <ReturnForm sale={data.sale} onClose={onClose} onReturned={onReturned} />}
      </QueryState>
    </Modal>
  )
}
