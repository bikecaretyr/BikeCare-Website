import { CollectPaymentModal } from '@/features/billing'
import { payJob } from '@/features/jobs'
import { paySale } from '@/features/sales'
import { useSave } from '@/shared/api/useSave'
import type { CreditRow, PaymentInput } from '@/shared/types'

export function CollectCredit({ row, onClose }: { row: CreditRow; onClose: () => void }) {
  const pay: (id: string, payment: PaymentInput) => Promise<unknown> = row.kind === 'job' ? payJob : paySale
  const collect = useSave({
    mutationFn: (payment: PaymentInput) =>
      pay(row._id, { ...payment, note: payment.note ?? 'Credit balance collected' }),
    invalidates: ['credits', 'jobs', 'sales', 'reports'],
    success: 'Collected',
    onSuccess: onClose,
  })

  return (
    <CollectPaymentModal
      title={`Collect Payment — ${row.vehicleNumber || row.number}`}
      total={row.totalAmount}
      paid={row.paidAmount}
      balance={row.balanceAmount}
      onCollect={collect.mutateAsync}
      onClose={onClose}
    />
  )
}
