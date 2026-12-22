import { useState } from 'react'
import { PAYMENT_MODES } from '@/shared/constants'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { PaymentInput, PaymentMode } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'

interface CollectPaymentModalProps {
  title: string
  total: number
  paid: number
  balance: number
  /** Show errors in here (useSave does); the button stays disabled until the promise settles */
  onCollect: (payment: PaymentInput) => Promise<unknown>
  onClose: () => void
}

export function CollectPaymentModal({ title, total, paid, balance, onCollect, onClose }: CollectPaymentModalProps) {
  const [amount, setAmount] = useState(String(balance))
  const [mode, setMode] = useState<PaymentMode>('Cash')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = () => {
    const received = Number(amount)
    if (!(received > 0)) return toast('Enter valid amount', 'error')
    if (received > balance) return toast('Amount cannot exceed balance', 'error')
    setBusy(true)
    void Promise.allSettled([onCollect({ amount: received, mode, note: note.trim() || undefined })]).then(() =>
      setBusy(false)
    )
  }

  return (
    <Modal open onClose={onClose} title={title}>
      <div className="space-y-4">
        <div className="rounded-xl bg-surface-2 p-3 text-sm">
          <div>Total: {fmtRupees(total)}</div>
          <div>Paid: {fmtRupees(paid)}</div>
          <div className="font-bold text-red-400">Balance: {fmtRupees(balance)}</div>
        </div>
        <FormGrid>
          <Field label="Amount received">
            <input
              className="input"
              type="number"
              min="0"
              max={balance}
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />
          </Field>
          <Field label="Payment Mode">
            <select className="input" value={mode} onChange={e => setMode(e.target.value as PaymentMode)}>
              {PAYMENT_MODES.map(m => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <Field label="Note (optional)" span>
            <input className="input" value={note} onChange={e => setNote(e.target.value)} />
          </Field>
        </FormGrid>
        <FormActions>
          <button className="btn-outline" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" type="button" onClick={submit} disabled={busy}>
            {busy ? <Spinner size="sm" /> : 'Collect Payment'}
          </button>
        </FormActions>
      </div>
    </Modal>
  )
}
