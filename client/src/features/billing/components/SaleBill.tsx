import { saleToBill } from '../bills/saleToBill'
import { useSaleBill } from '../queries'
import { BillViewer } from './BillViewer'

export function SaleBill({ saleId, onClose }: { saleId: string; onClose: () => void }) {
  const { data, error, refetch } = useSaleBill(saleId)

  return (
    <BillViewer
      title={`Bill — ${data?.sale.saleNo ?? ''}`}
      bill={data && saleToBill(data.sale, data.creditNotes)}
      error={error}
      onRetry={refetch}
      onClose={onClose}
    />
  )
}
