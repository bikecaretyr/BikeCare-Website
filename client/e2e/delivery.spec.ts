import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { ADMIN, adminApi, expectUsable, signIn, visit } from './helpers'

/** A finished job with ₹100 owing, in the first branch */
async function readyJob(request: APIRequestContext, vehicleNumber: string) {
  const api = await adminApi(request)
  const { branches } = await api.get('/branches')
  const details = { vehicleNumber, brand: 'Honda', mechanic: 'Ravi', status: 'Ready', labourCharge: 100 }
  await api.post('/jobs', { ...details, branch: branches[0]._id })
}

async function stored(request: APIRequestContext, vehicle: string) {
  const { jobs } = await (await adminApi(request)).get(`/jobs?vehicle=${vehicle}`)
  return [jobs.length, jobs[0].status, jobs[0].paymentMode, jobs[0].balanceAmount]
}

/** Opens the job's Deliver step and saves it */
async function deliver(page: Page, vehicle: string) {
  await page.getByPlaceholder('Search jobs...').fill(vehicle)
  // Until the list shows only this job, the button may belong to another one
  await expect(page.getByRole('main').getByText(/^TN\d/).filter({ visible: true })).toHaveText([vehicle])
  await page.getByRole('button', { name: 'Deliver', exact: true }).click()
  await page.getByRole('dialog', { name: 'Edit Job' }).getByRole('button', { name: 'Save' }).click()
  return page.getByRole('dialog', { name: 'Payment before delivery' })
}

test.beforeEach(async ({ page }) => {
  await signIn(page, ADMIN)
  await visit(page, '/admin/jobs')
})

test('delivering with money owed can be called off or agreed as credit', async ({ page, request }, { project }) => {
  const vehicle = `TN50${project.name.slice(0, 2).toUpperCase()}0001`
  await readyJob(request, vehicle)

  let prompt = await deliver(page, vehicle)
  await expect(prompt).toContainText('₹100')
  await expectUsable(page)
  await prompt.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await stored(request, vehicle)).toEqual([1, 'Ready', 'Cash', 100])

  prompt = await deliver(page, vehicle)
  await prompt.getByRole('button', { name: 'Deliver on Credit' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await stored(request, vehicle)).toEqual([1, 'Delivered', 'Credit', 100])
})

test('collecting the whole balance delivers the job', async ({ page, request }, { project }) => {
  const vehicle = `TN50${project.name.slice(0, 2).toUpperCase()}0002`
  await readyJob(request, vehicle)

  const prompt = await deliver(page, vehicle)
  await prompt.getByRole('button', { name: 'Collect Now' }).click()
  const payment = page.getByRole('dialog', { name: /Collect Payment/ })
  await payment.getByLabel('Amount received').fill('40')
  await payment.getByRole('button', { name: 'Collect Payment' }).click()

  // Part paid: the question comes back for the rest
  await expect(prompt).toContainText('₹60')
  await prompt.getByRole('button', { name: 'Collect Now' }).click()
  await payment.getByRole('button', { name: 'Collect Payment' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await stored(request, vehicle)).toEqual([1, 'Delivered', 'Cash', 0])
})

test('a new job entered as delivered asks too, and Credit can be chosen up front', async ({ page, request }, {
  project,
}) => {
  const fill = async (vehicle: string, mode?: string) => {
    await page.getByRole('button', { name: 'New Job' }).click()
    const form = page.getByRole('dialog', { name: 'New Job' })
    await form.getByRole('textbox', { name: 'Vehicle Number' }).fill(vehicle)
    await form.getByLabel('Brand').selectOption('Honda')
    await form.getByRole('combobox', { name: 'Branch' }).selectOption({ index: 1 })
    await form.getByLabel('Mechanic').fill('Ravi')
    await form.getByLabel('Status', { exact: true }).selectOption('Delivered')
    await form.getByLabel('Labour Charge').fill('100')
    if (mode) await form.getByLabel('Payment Mode').selectOption(mode)
    await form.getByRole('button', { name: 'Create Job Card' }).click()
  }
  const suffix = project.name.slice(0, 2).toUpperCase()

  await fill(`TN50${suffix}0003`)
  const prompt = page.getByRole('dialog', { name: 'Payment before delivery' })
  await prompt.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('dialog', { name: /Job sheet/ })).toBeVisible()
  expect(await stored(request, `TN50${suffix}0003`)).toEqual([1, 'Ready', 'Cash', 100])
  await page
    .getByRole('dialog', { name: /Job sheet/ })
    .getByRole('button', { name: 'Close' })
    .click()

  await fill(`TN50${suffix}0004`, 'Credit')
  await expect(page.getByRole('dialog', { name: /Job sheet/ })).toBeVisible()
  expect(await stored(request, `TN50${suffix}0004`)).toEqual([1, 'Delivered', 'Credit', 100])
})
