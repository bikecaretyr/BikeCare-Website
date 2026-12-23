import { expect, test } from 'vitest'
import type { JobCard } from '@/shared/types'
import { billTotals } from '@/shared/utils/gst'
import { canChooseBillType, jobToBill } from './jobToBill'

const gst = { number: '33ABCDE1234F1Z5', partsHsn: '8714', labourSac: '998714', partsRate: 18, labourRate: 18 }
const job = (extra: Partial<JobCard> = {}) =>
  ({
    jobNo: 'JC-1',
    status: 'Delivered',
    branch: { name: 'Main', gst, address: { state: 'Tamil Nadu' } },
    labourCharge: 100,
    waterWash: 0,
    discount: 10,
    serviceInDate: '2026-01-05',
    ...extra,
  }) as JobCard

const totalOf = (bill: ReturnType<typeof jobToBill>) => billTotals(bill.lines, bill.discount.amount).total

test('a plain bill carries the job number and no GST, for the same money', () => {
  const tax = jobToBill(job())
  const plain = jobToBill(job(), true)
  expect(plain).toMatchObject({ title: 'Invoice', number: 'JC-1', gstin: undefined, date: '2026-01-05' })
  expect(plain.lines.map(line => [line.rate, line.hsn])).toEqual([[0, '']])
  expect(plain.references).toHaveLength(1)
  expect(totalOf(plain)).toBe(totalOf(tax))
})

test('an issued invoice stays a tax invoice', () => {
  const invoice = { number: 'A/25-26/0001', issuedAt: '2026-01-06', gstin: gst.number }
  expect(jobToBill(job({ invoice } as Partial<JobCard>), true)).toMatchObject({ title: 'Tax Invoice' })
})

test('the bill type is offered only while a tax invoice could still be issued', () => {
  expect(canChooseBillType(job())).toBe(true)
  expect(canChooseBillType(job({ status: 'Ready' }))).toBe(true)
  expect(canChooseBillType(job({ status: 'In Progress' }))).toBe(false)
  expect(canChooseBillType(job({ branch: { name: 'No GST' } } as Partial<JobCard>))).toBe(false)
  expect(canChooseBillType(job({ invoice: { number: 'A/1' } } as Partial<JobCard>))).toBe(false)
})
