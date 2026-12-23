import type { JobCard, SpareItem } from '@/shared/types'
import { today } from '@/shared/utils/format'
import type { JobInput } from '../api'
import { branchIdOf } from '../jobRules'

/** Starting values a caller may give the job form */
export type JobFormInitial = Partial<{
  vehicleNumber: string
  brand: string
  model: string
  customerName: string
  customerPhone: string
  kmReading: string
  serviceInDate: string
  expectedDelivery: string
  branch: string
  serviceMode: string
  mechanic: string
  complaint: string
  status: string
}>

export type JobFormValues = Required<JobFormInitial> & {
  engineOil: string
  workDone: string
  labourCharge: string
  waterWash: string
  discount: string
  /** Empty until the user picks one, so that saving cannot undo what a payment has set since */
  paymentMode: string
}

export type SetJobValue = (field: keyof JobFormValues, value: string) => void

const blank = (): JobFormValues => ({
  vehicleNumber: '',
  brand: '',
  model: '',
  customerName: '',
  customerPhone: '',
  kmReading: '',
  serviceInDate: today(),
  expectedDelivery: '',
  branch: '',
  serviceMode: 'General Service',
  mechanic: '',
  complaint: '',
  status: 'Received',
  engineOil: '',
  workDone: '',
  labourCharge: '0',
  waterWash: '0',
  discount: '0',
  paymentMode: '',
})

const day = (date?: string) => date?.split('T')[0] ?? ''

const valuesOf = (job: JobCard): JobFormValues => ({
  vehicleNumber: job.vehicleNumber,
  brand: job.brand,
  model: job.model ?? '',
  customerName: job.customerName ?? '',
  customerPhone: job.customerPhone ?? '',
  kmReading: String(job.kmReading ?? ''),
  serviceInDate: day(job.serviceInDate),
  expectedDelivery: day(job.expectedDelivery),
  branch: branchIdOf(job) ?? '',
  serviceMode: job.serviceMode,
  mechanic: job.mechanic,
  complaint: job.complaint ?? '',
  status: job.status,
  engineOil: job.engineOil ?? '',
  workDone: job.workDone ?? '',
  labourCharge: String(job.labourCharge),
  waterWash: String(job.waterWash),
  discount: String(job.discount),
  paymentMode: '',
})

export const startingValues = (initial: JobFormInitial, job?: JobCard): JobFormValues => ({
  ...(job ? valuesOf(job) : blank()),
  ...initial,
})

export const charges = (values: JobFormValues) => ({
  labourCharge: Number(values.labourCharge) || 0,
  waterWash: Number(values.waterWash) || 0,
  discount: Number(values.discount) || 0,
})

export function missingField(values: JobFormValues, needsBranch: boolean) {
  if (!values.vehicleNumber) return 'Vehicle number required'
  if (!values.brand) return 'Brand required'
  if (!values.mechanic) return 'Mechanic name required'
  if (needsBranch && !values.branch) return 'Branch required'
}

/** The fields every job form sends; charges and work done only when the form shows them */
export function toJobInput(values: JobFormValues, withService: boolean): JobInput {
  const {
    branch: _branch,
    kmReading,
    engineOil,
    workDone,
    labourCharge,
    waterWash,
    discount,
    paymentMode,
    ...intake
  } = values
  const input: JobInput = {
    ...intake,
    kmReading: kmReading ? Number(kmReading) : undefined,
    serviceInDate: intake.serviceInDate || undefined,
    expectedDelivery: intake.expectedDelivery || undefined,
  }
  if (!withService) return input
  return { ...input, engineOil, workDone, ...charges(values), ...(paymentMode && { paymentMode }) }
}

export const spareCount = (lines: SpareItem[]) => lines.reduce((sum, line) => sum + line.qty, 0)
