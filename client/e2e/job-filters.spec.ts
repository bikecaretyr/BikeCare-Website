import { expect, test } from '@playwright/test'
import { ADMIN, adminApi, expectUsable, signIn, visit } from './helpers'

test('jobs can be filtered by how they are paid', async ({ page, request }, { project }) => {
  const tag = `TN54${project.name.slice(0, 2).toUpperCase()}`
  const api = await adminApi(request)
  const { branches } = await api.get('/branches')
  const job = { brand: 'Honda', mechanic: 'Ravi', labourCharge: 100, branch: branches[0]._id }
  await api.post('/jobs', { ...job, vehicleNumber: `${tag}0001`, paymentMode: 'Credit' })
  await api.post('/jobs', { ...job, vehicleNumber: `${tag}0002` })

  await signIn(page, ADMIN)
  await visit(page, '/admin/jobs')
  await page.getByPlaceholder('Search jobs...').fill(tag)
  const listed = page.getByRole('main').getByText(/^TN\d/).filter({ visible: true })
  await expect(listed).toHaveCount(2)

  const mode = page.getByRole('combobox', { name: 'Payment mode' })
  await mode.selectOption('Credit')
  await expect(listed).toHaveText([`${tag}0001`])
  await mode.selectOption('Cash')
  await expect(listed).toHaveText([`${tag}0002`])
  await expectUsable(page)
  await mode.selectOption('')
  await expect(listed).toHaveCount(2)
})
