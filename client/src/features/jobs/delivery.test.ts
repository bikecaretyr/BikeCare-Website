import { expect, test } from 'vitest'
import type { JobCard } from '@/shared/types'
import { startingValues, toJobInput } from './components/jobFormValues'
import { heldStatus, owesOnDelivery } from './delivery'

const job = (extra: Partial<JobCard>) =>
  ({ status: 'Ready', paymentMode: 'Cash', labourCharge: 100, paidAmount: 0, ...extra }) as JobCard

test('delivering asks about money only when some is owed and the job is not credit', () => {
  const deliver = { status: 'Delivered', labourCharge: 100 }
  expect(owesOnDelivery(job({}), deliver)).toBe(true)
  expect(owesOnDelivery(undefined, deliver)).toBe(true)
  expect(owesOnDelivery(job({ paidAmount: 100 }), deliver)).toBe(false)
  expect(owesOnDelivery(job({ paymentMode: 'Credit' }), deliver)).toBe(false)
  expect(owesOnDelivery(job({}), { ...deliver, paymentMode: 'Credit' })).toBe(false)
  expect(owesOnDelivery(job({ status: 'Delivered' }), deliver)).toBe(false)
  expect(owesOnDelivery(job({}), { status: 'Ready', labourCharge: 100 })).toBe(false)
  expect(owesOnDelivery(undefined, { status: 'Delivered', labourCharge: 0 })).toBe(false)
})

test('the parts and extras already on the job count towards what is owed', () => {
  const stored = job({ labourCharge: 0, sparesUsed: [{ sellingPrice: 50, qty: 2 } as never] })
  expect(owesOnDelivery(stored, { status: 'Delivered' })).toBe(true)
})

test('the payment mode is sent only once it has been chosen', () => {
  const values = startingValues({}, job({ sparesUsed: [] }))
  expect(toJobInput(values, true)).not.toHaveProperty('paymentMode')
  expect(toJobInput({ ...values, paymentMode: 'Credit' }, true).paymentMode).toBe('Credit')
  expect(toJobInput({ ...values, paymentMode: 'Credit' }, false)).not.toHaveProperty('paymentMode')
})

test('a job that cannot take a payment yet waits for delivery as Ready', () => {
  expect(heldStatus(undefined)).toBe('Ready')
  expect(heldStatus(job({ status: 'Cancelled' }))).toBe('Ready')
  expect(heldStatus(job({ status: 'In Progress' }))).toBeUndefined()
})
