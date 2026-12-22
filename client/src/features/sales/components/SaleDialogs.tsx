import { useState } from 'react'
import { CreditNoteBill, SaleBill } from '@/features/billing'
import type { Sale } from '@/shared/types'
import { CollectSalePayment } from './CollectSalePayment'
import { ReturnModal } from './ReturnModal'
import { SaleDetailsModal } from './SaleDetailsModal'
import { SaleFormModal } from './SaleFormModal'

export type SaleDialog =
  | { type: 'new' }
  | { type: 'details' | 'bill' | 'return'; saleId: string }
  | { type: 'collect'; sale: Sale }
  | { type: 'creditNote'; saleId: string; creditNoteId: string }

interface SaleDialogsProps {
  dialog: SaleDialog | null
  onChange: (dialog: SaleDialog | null) => void
}

export function SaleDialogs({ dialog, onChange }: SaleDialogsProps) {
  // Printed from the details, which stay open underneath
  const [creditNoteId, setCreditNoteId] = useState<string>()
  const close = () => {
    setCreditNoteId(undefined)
    onChange(null)
  }
  if (!dialog) return null

  switch (dialog.type) {
    case 'new':
      return <SaleFormModal onClose={close} onSaved={sale => onChange({ type: 'bill', saleId: sale._id })} />
    case 'bill':
      return <SaleBill saleId={dialog.saleId} onClose={close} />
    case 'collect':
      return <CollectSalePayment sale={dialog.sale} onClose={close} />
    case 'return':
      return (
        <ReturnModal
          saleId={dialog.saleId}
          onClose={close}
          onReturned={creditNoteId => onChange({ type: 'creditNote', saleId: dialog.saleId, creditNoteId })}
        />
      )
    case 'creditNote':
      return <CreditNoteBill saleId={dialog.saleId} creditNoteId={dialog.creditNoteId} onClose={close} />
    case 'details':
      return (
        <>
          <SaleDetailsModal saleId={dialog.saleId} onClose={close} onPrintCreditNote={setCreditNoteId} />
          {creditNoteId && (
            <CreditNoteBill
              saleId={dialog.saleId}
              creditNoteId={creditNoteId}
              onClose={() => setCreditNoteId(undefined)}
            />
          )}
        </>
      )
  }
}
