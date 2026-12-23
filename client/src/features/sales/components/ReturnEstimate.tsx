import { fmtRupees } from '@/shared/utils/format'

interface ReturnEstimateProps {
  value: number
  balanceReduced: number
  refund: number
}

export function ReturnEstimate({ value, balanceReduced, refund }: ReturnEstimateProps) {
  return (
    <div className="rounded-xl bg-surface-2 p-3 text-sm">
      <div>Refund value: {fmtRupees(value)}</div>
      <div>Reduces balance: {fmtRupees(balanceReduced)}</div>
      <div className="font-bold text-brand-ink">Paid back: {fmtRupees(refund)}</div>
    </div>
  )
}
