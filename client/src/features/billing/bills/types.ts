import type { Branch } from '@/shared/types'
import type { BillLine } from '@/shared/utils/gst'

/** A line of text beside the totals: a heading ("Payment:") or a detail under one */
export interface Remark {
  label?: string
  text?: string
}

/** Everything a printed bill shows. Totals and tax are worked out from the lines and the discount. */
export interface Bill {
  title: string
  number: string
  date: string
  references: { label: string; value: string }[]
  branch?: Branch
  gstin?: string
  billTo: { name: string; phone?: string; gstin?: string }
  vehicle?: { name: string; details: string[] }
  work?: { complaint?: string; workDone?: string }
  lines: BillLine[]
  discount: { label: string; amount: number }
  totalLabel: string
  /** Rows under the total, such as Paid and Balance due */
  summary: { label: string; amount: number }[]
  remarks: Remark[]
  creditNotes?: { number: string; amount: number }[]
}
