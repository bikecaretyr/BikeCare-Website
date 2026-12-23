import { Modal, QueryState } from '@/shared/ui'
import { useSale } from '../queries'
import { SaleDetails } from './SaleDetails'

interface SaleDetailsModalProps {
  saleId: string
  onClose: () => void
  onPrintCreditNote: (creditNoteId: string) => void
}

export function SaleDetailsModal({ saleId, onClose, onPrintCreditNote }: SaleDetailsModalProps) {
  const { data, isLoading, error, refetch } = useSale(saleId)

  return (
    <Modal open onClose={onClose} title={`Sale — ${data?.sale.saleNo ?? ''}`}>
      <QueryState isLoading={isLoading} error={data ? null : error} onRetry={refetch}>
        {data && <SaleDetails {...data} onPrintCreditNote={onPrintCreditNote} />}
      </QueryState>
    </Modal>
  )
}
