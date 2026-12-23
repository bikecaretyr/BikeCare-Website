import { expect, test } from '@playwright/test'
import { adminApi, expectUsable, signIn, visit } from './helpers'

test('a manager keeps the vendor list that every branch shares', async ({ page, request }, info) => {
  const api = await adminApi(request)
  const { branches } = await api.get('/branches')
  const tag = `${info.project.name}-${info.repeatEachIndex}`
  const who = { email: `buyer-${tag}@example.test`, password: 'Password123' }
  await api.post('/users', { ...who, name: 'Buyer', role: 'manager', branch: branches[0]._id })
  await api.post('/vendors', { name: `Elsewhere ${tag}`, branches: [branches[1]._id] })

  await signIn(page, who)
  await visit(page, '/manager/inventory')
  await page.getByRole('button', { name: /^Vendors/ }).click()
  await expect(page.getByRole('main').getByText(`Elsewhere ${tag}`).filter({ visible: true })).toBeVisible()
  await page.getByRole('button', { name: '+ New Vendor' }).click()
  const form = page.getByRole('dialog', { name: 'New Vendor' })
  await form.getByLabel('Vendor Name').fill(`Mine ${tag}`)
  await expect(form).toContainText('Usually supplies')
  await expectUsable(page)
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('main').getByText(`Mine ${tag}`).filter({ visible: true })).toBeVisible()
})
