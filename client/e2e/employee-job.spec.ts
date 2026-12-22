import { expect, test } from '@playwright/test'
import { adminApi, EMPLOYEE, expectUsable, signIn, stockedPart, visit } from './helpers'

test('an employee records details and money on a job, and asks for its deletion', async ({ page, request }, {
  project,
}) => {
  const vehicle = `TN51${project.name.slice(0, 2).toUpperCase()}0001`
  const api = await adminApi(request)
  const { branch } = await stockedPart(request, `EMP-${project.name}`)
  const details = { vehicleNumber: vehicle, brand: 'Honda', mechanic: 'Ravi', labourCharge: 100, branch }
  await api.post('/jobs', details)
  const stored = async () => (await api.get(`/jobs?vehicle=${vehicle}`)).jobs[0]

  await signIn(page, EMPLOYEE)
  await visit(page, '/portal/jobs')
  await page.getByPlaceholder('Search vehicle, customer, job no...').fill(vehicle)
  await expect(page.getByRole('main').getByText(/^TN\d/).filter({ visible: true })).toHaveText([vehicle])
  await page.getByRole('main').getByText(vehicle).filter({ visible: true }).click()

  const job = page.getByRole('dialog').first()
  await job.getByLabel('Engine Oil').fill('10W-30')
  await job.getByLabel('Work Done').fill('Changed oil')
  await job.getByRole('button', { name: 'Save details' }).click()
  await expect.poll(async () => (await stored()).engineOil).toBe('10W-30')

  await job.getByRole('button', { name: 'Collect payment' }).click()
  const payment = page.getByRole('dialog', { name: /Collect Payment/ })
  await payment.getByRole('button', { name: 'Collect Payment' }).click()
  await expect(payment).toBeHidden()
  await expect(job.getByRole('button', { name: 'Collect payment' })).toHaveCount(0)
  expect((await stored()).balanceAmount).toBe(0)

  await job.getByRole('button', { name: 'Request deletion' }).click()
  await job.getByRole('button', { name: 'Send request' }).click()
  await expect(job).toContainText('Deletion requested')
  await expectUsable(page)
})
