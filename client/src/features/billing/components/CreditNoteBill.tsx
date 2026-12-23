import { creditNoteToBill } from '../bills/creditNoteToBill'
import { useSaleBill } from '../queries'
import { BillViewer } from './BillViewer'

interface CreditNoteBillProps {
  saleId: string
  creditNoteId: string
  onClose: () => void
}

export function CreditNoteBill({ saleId, creditNoteId, onClose }: CreditNoteBillProps) {
  const { data, error, isFetching, refetch } = useSaleBill(saleId)
  const note = data?.creditNotes.find(n => n._id === creditNoteId)
  const missing = data && !note && !isFetching ? new Error('Credit note not found.') : null

  return (
    <BillViewer
      title={`Credit note — ${note?.number ?? ''}`}
      bill={data && note && creditNoteToBill(note, data.sale)}
      error={error ?? missing}
      onRetry={refetch}
      onClose={onClose}
    />
  )
}
