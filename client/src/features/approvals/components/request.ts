import type { ApprovalRequest } from '@/shared/types'
import { fmtDate, fmtRupees } from '@/shared/utils/format'

export const APPROVAL_STATUSES: ApprovalRequest['status'][] = ['Pending', 'Approved', 'Rejected']

const LABELS: Record<string, string> = {
  jobNo: 'Job No',
  vehicleNumber: 'Vehicle',
  customerName: 'Customer',
  status: 'Status',
  totalAmount: 'Total',
  partNumber: 'Part Number',
  partName: 'Part Name',
  brand: 'Brand',
  shelf: 'Shelf',
  minStock: 'Min Stock',
  totalStock: 'Stock',
  mechanic: 'Mechanic',
  engineOil: 'Engine Oil',
  workDone: 'Work Done',
  labourCharge: 'Labour Charge',
  waterWash: 'Water Wash',
  discount: 'Discount',
  paymentMode: 'Payment Mode',
  expectedDelivery: 'Expected Delivery',
  actualDelivery: 'Actual Delivery',
}
const MONEY = ['totalAmount', 'labourCharge', 'waterWash', 'discount']
const DATES = ['expectedDelivery', 'actualDelivery']
// What identifies the thing a delete request would remove
const DELETED_FIELDS: Record<string, string[]> = {
  job_delete: ['jobNo', 'vehicleNumber', 'customerName', 'status', 'totalAmount'],
  part_delete: ['partNumber', 'partName', 'brand', 'totalStock'],
}

export interface Change {
  label: string
  from?: string
  to?: string
}

export const typeLabel = (type: string) => type.replace(/_/g, ' ')

function show(key: string, value: unknown) {
  if (value === undefined || value === null || value === '') return '—'
  if (MONEY.includes(key)) return fmtRupees(Number(value))
  if (DATES.includes(key)) return fmtDate(String(value))
  return String(value)
}

const label = (key: string) => LABELS[key] ?? key

export function describeChanges({ type, currentData, requestedData = {} }: ApprovalRequest): Change[] {
  const deleted = DELETED_FIELDS[type]
  if (deleted) return deleted.map(key => ({ label: label(key), from: show(key, currentData?.[key]) }))

  return Object.entries(requestedData)
    .filter(([key, value]) => key !== 'branch' && (value === null || typeof value !== 'object'))
    .map(([key, value]) => ({
      label: label(key),
      from: currentData && show(key, currentData[key]),
      to: show(key, value),
    }))
    .filter(change => change.from !== change.to)
}

/** The job or part an edit or delete is about */
export function subject({ currentData }: ApprovalRequest) {
  return [currentData?.jobNo ?? currentData?.partNumber, currentData?.vehicleNumber ?? currentData?.partName]
    .filter(Boolean)
    .join(' · ')
}
