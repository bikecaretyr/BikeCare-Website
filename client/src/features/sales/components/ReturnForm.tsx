import { useState, type FormEvent } from 'react'
import { PAYMENT_MODES } from '@/shared/constants'
import { useSave } from '@/shared/api/useSave'
import type { PaymentMode, Sale } from '@/shared/types'
import { Field, FormActions, Spinner } from '@/shared/ui'
import { returnSaleItems, type ReturnInput } from '../api'
import { estimateReturn, lineKey } from '@/shared/utils/money'
import { ReturnEstimate } from './ReturnEstimate'
import { ReturnLines } from './ReturnLines'

interface ReturnFormProps {
  sale: Sale
  onClose: () => void
  onReturned: (creditNoteId: string) => void
}

export function ReturnForm({ sale, onClose, onReturned }: ReturnFormProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [refundMode, setRefundMode] = useState<PaymentMode>('Cash')
  const [reason, setReason] = useState('')
  const estimate = estimateReturn(sale, quantities)
  const items = sale.items
    .map(({ partId, vendorBatchId }) => ({
      partId,
      vendorBatchId,
      qty: quantities[lineKey({ partId, vendorBatchId })] ?? 0,
    }))
    .filter(item => item.qty > 0)

  const save = useSave({
    mutationFn: (input: ReturnInput) => returnSaleItems(sale._id, input),
    invalidates: ['sales', 'parts', 'credits', 'reports'],
    success: data => data.message,
    onSuccess: data => onReturned(data.creditNote._id),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate({
      items,
      refundMode: estimate.refund > 0 ? refundMode : undefined,
      reason: reason.trim() || undefined,
    })
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <ReturnLines items={sale.items} quantities={quantities} onChange={setQuantities} />
      <ReturnEstimate {...estimate} />
      {estimate.refund > 0 && (
        <Field label="Refund mode">
          <select className="input" value={refundMode} onChange={e => setRefundMode(e.target.value as PaymentMode)}>
            {PAYMENT_MODES.map(mode => (
              <option key={mode}>{mode}</option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Reason (optional)">
        <input className="input" value={reason} onChange={e => setReason(e.target.value)} />
      </Field>
      <FormActions>
        <button className="btn-outline" type="button" onClick={onClose}>
          Cancel
        </button>
        <button className="btn-primary" type="submit" disabled={save.isPending || !items.length}>
          {save.isPending ? <Spinner size="sm" /> : 'Return Items'}
        </button>
      </FormActions>
    </form>
  )
}
