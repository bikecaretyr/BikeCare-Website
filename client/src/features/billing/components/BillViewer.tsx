import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useEscape } from '@/shared/hooks/useEscape'
import { QueryState } from '@/shared/ui'
import type { Bill } from '../bills/types'
import { BillDocument } from './BillDocument'

const PRINT_STYLES = `
  @media print {
    @page { size: A4 portrait; margin: 10mm; }
    html, body { height: auto !important; background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body > *:not(#bms-invoice-wrapper), #bms-invoice-wrapper .no-print { display: none !important; }
    #bms-invoice-wrapper { position: static !important; overflow: visible !important; background: #fff !important; padding: 0 !important; }
    #bms-invoice { max-width: 100% !important; padding: 0 !important; overflow: visible !important; }
    #bms-invoice thead { display: table-header-group; }
    #bms-invoice tr, #bms-invoice .invoice-break-avoid { break-inside: avoid; }
  }
`

interface BillViewerProps {
  title: string
  /** Absent while loading, or when `error` says why it can't be shown */
  bill?: Bill
  error: Error | null
  onRetry: () => void
  onClose: () => void
  onPrint?: () => void
  /** While saving or with unsaved changes, which Escape must not throw away either */
  printDisabled?: boolean
  /** Buttons shown before Print */
  actions?: ReactNode
  /** Shown under the buttons, never printed */
  children?: ReactNode
}

export function BillViewer(props: BillViewerProps) {
  const { title, bill, error, onRetry, onClose, onPrint = () => window.print(), actions, children } = props
  useEscape(() => !props.printDisabled && onClose())

  return createPortal(
    <div id="bms-invoice-wrapper" className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4">
      <style>{PRINT_STYLES}</style>

      <div className="no-print card mx-auto mb-4 w-full max-w-[190mm] space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="card-title mr-auto">{title}</div>
          <button className="btn-outline" type="button" onClick={onClose}>
            Close
          </button>
          {actions}
          <button className="btn-primary" type="button" onClick={onPrint} disabled={!bill || props.printDisabled}>
            Print
          </button>
        </div>
        {children}
      </div>

      {bill ? (
        <BillDocument bill={bill} />
      ) : (
        <div className="no-print">
          <QueryState isLoading={!error} error={error} onRetry={onRetry}>
            {null}
          </QueryState>
        </div>
      )}
    </div>,
    document.body
  )
}
