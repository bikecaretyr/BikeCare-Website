import { expect, test } from '@playwright/test'
import { ADMIN, adminApi, expectUsable, signIn, visit } from './helpers'

test('a plain bill prints without using up an invoice number', async ({ page, request }, { project }) => {
  const code = project.name.slice(0, 2).toUpperCase()
  const vehicle = `TN55${code}0001`
  const api = await adminApi(request)
  const { branch } = await api.post('/branches', { name: `GST ${project.name}`, code: `G${code}` })
  await api.patch(`/branches/${branch._id}/gst`, { number: '33ABCDE1234F1Z5' })
  const details = { vehicleNumber: vehicle, brand: 'Honda', mechanic: 'Ravi', status: 'Ready', labourCharge: 118 }
  await api.post('/jobs', { ...details, branch: branch._id })
  const invoice = async () => (await api.get(`/jobs?vehicle=${vehicle}`)).jobs[0].invoice?.number

  await page.addInitScript(() => {
    window.print = () => document.body.setAttribute('data-printed', 'yes')
  })
  await signIn(page, ADMIN)
  await visit(page, '/admin/jobs')
  await page.getByPlaceholder('Search jobs...').fill(vehicle)
  await expect(page.getByRole('main').getByText(/^TN\d/).filter({ visible: true })).toHaveText([vehicle])
  await page.getByRole('button', { name: 'Bill', exact: true }).click()

  const bill = page.getByRole('dialog', { name: /^Bill/ })
  await expect(bill).toContainText('GSTIN: 33ABCDE1234F1Z5')
  await bill.getByRole('radio', { name: /Plain bill/ }).check()
  await expect(bill).not.toContainText('GSTIN')
  await expectUsable(page)
  await bill.getByRole('button', { name: 'Print' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes')
  expect(await invoice()).toBeUndefined()

  await bill.getByRole('radio', { name: /Tax invoice/ }).check()
  await bill.getByRole('button', { name: 'Print' }).click()
  await expect.poll(invoice).toMatch(/\/0001$/)
  await expect(bill.getByRole('radio')).toHaveCount(0)
})
