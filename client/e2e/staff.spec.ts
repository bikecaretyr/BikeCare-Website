import { expect, test } from '@playwright/test'
import { ADMIN, adminApi, EMPLOYEE, expectUsable, signIn, stockedPart, visit } from './helpers'

const ADMIN_PAGES = [
  'dashboard',
  'jobs',
  'approvals',
  'bookings',
  'credits',
  'inventory',
  'sales',
  'employees',
  'branches',
  'services',
  'reports',
  'profile',
]
const PORTAL_PAGES = ['dashboard', 'new-job', 'bookings', 'jobs', 'parts', 'sales', 'requests', 'profile']

for (const theme of ['light', 'dark']) {
  test(`every admin page is usable in the ${theme} theme`, async ({ page }) => {
    test.slow()
    await page.addInitScript(value => localStorage.setItem('bms-theme', value), theme)
    await signIn(page, ADMIN)
    for (const name of ADMIN_PAGES) {
      await visit(page, `/admin/${name}`)
      await expect(page.locator('main h1')).toBeVisible()
      await expectUsable(page)
    }
  })
}

test('every portal page is usable', async ({ page }) => {
  test.slow()
  await signIn(page, EMPLOYEE)
  for (const name of PORTAL_PAGES) {
    await visit(page, `/portal/${name}`)
    await expect(page.locator('main h1, main .page-title, main .font-heading').first()).toBeVisible()
    await expectUsable(page)
  }
})

test('an employee creates a job card', async ({ page }, { project }) => {
  const vehicle = `TN49${project.name.slice(0, 2).toUpperCase()}1234`
  await signIn(page, EMPLOYEE)
  await visit(page, '/portal/new-job')
  await page.getByRole('textbox', { name: 'Vehicle Number' }).fill(vehicle)
  await page.getByLabel('Brand').selectOption('Honda')
  await page.getByRole('button', { name: 'Create Job Card' }).click()

  // The job sheet opens, ready to print
  const sheet = page.getByRole('dialog', { name: /Job sheet/ })
  await expect(sheet).toContainText(vehicle)
  await sheet.getByRole('button', { name: 'Close' }).click()
  await expect(page).toHaveURL(/portal\/jobs/)
  await expect(page.getByRole('main')).toContainText(vehicle)
})

test('an employee sells a part over the counter', async ({ page, request }, { project }) => {
  const { partName } = await stockedPart(request, `E2E-${project.name}`)
  await signIn(page, EMPLOYEE)
  await visit(page, '/portal/sales')
  await page.getByRole('button', { name: 'New Sale' }).click()

  const dialog = page.getByRole('dialog', { name: 'New Sale' })
  await dialog.getByLabel('Search parts').fill(partName)
  await dialog.getByRole('button', { name: '+ Add' }).click()
  await dialog.getByLabel('Amount received').fill('80')
  await expectUsable(page)
  await dialog.getByRole('button', { name: 'Save Sale' }).click()
  await expect(dialog).toBeHidden()
})

test('the command palette opens a page', async ({ page }) => {
  await signIn(page, ADMIN)
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox', { name: 'Search pages' }).fill('report')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/admin\/reports/)
})

test('a manager signs in to the manager pages', async ({ page, request }, { project }) => {
  const api = await adminApi(request)
  const { branches } = await api.get('/branches')
  const manager = { email: `manager-${project.name}@example.test`, password: 'Manager@1234' }
  await api.post('/users', { ...manager, name: 'E2E Manager', role: 'manager', branch: branches[0]._id })

  await signIn(page, manager)
  await expect(page).toHaveURL(/manager\/dashboard/)
  await expectUsable(page)
})

test('the super admin signs in and can open the audit log', async ({ page }) => {
  await page.goto('/superadmin')
  await page.getByLabel('Username').fill('e2e')
  await page.getByLabel('Password', { exact: true }).fill('E2e@12345')
  await page.getByRole('button', { name: 'Access System' }).click()
  await page.waitForURL(/admin\/dashboard/)
  await visit(page, '/admin/audit')
  await expect(page.locator('main h1')).toHaveText('Audit Logs')
  await expectUsable(page)
})
