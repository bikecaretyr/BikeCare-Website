import { expect, test } from '@playwright/test'
import { ADMIN, expectUsable, signIn, visit } from './helpers'

// The installed app's worker would otherwise answer for the blocked server
test.use({ serviceWorkers: 'block' })

test('a reload while the server is down keeps the user signed in', async ({ page }) => {
  await signIn(page, ADMIN)
  await visit(page, '/admin/jobs')
  await expect(page.getByRole('button', { name: 'New Job' })).toBeVisible()

  await page.route('**/api/**', route => route.abort())
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('Cannot reach the server')
  await expectUsable(page)
  expect(page.url()).toMatch(/\/admin\/jobs$/)

  await page.unroute('**/api/**')
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByRole('button', { name: 'New Job' })).toBeVisible()
  expect(page.url()).toMatch(/\/admin\/jobs$/)
})

test('the public site opens while the server is down', async ({ page }) => {
  await page.route('**/api/**', route => route.abort())
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByText('Cannot reach the server')).toHaveCount(0)
})
