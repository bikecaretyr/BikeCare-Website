import { CollectPaymentModal } from '@/features/billing'
import { useSave } from '@/shared/api/useSave'
import type { PaymentInput, Sale } from '@/shared/types'
import { paySale } from '../api'

export function CollectSalePayment({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  const collect = useSave({
    mutationFn: (payment: PaymentInput) => paySale(sale._id, payment),
    invalidates: ['sales', 'credits', 'reports'],
    success: data => data.message,
    onSuccess: onClose,
  })

  return (
    <CollectPaymentModal
      title={`Collect Payment — ${sale.saleNo}`}
      total={sale.totalAmount}
      paid={sale.paidAmount}
      balance={sale.balanceAmount}
      onCollect={collect.mutateAsync}
      onClose={onClose}
    />
  )
}
