import { expect, test } from '@playwright/test'
import { expectUsable } from './helpers'

test('a refused sign-in says why', async ({ page }, { project }) => {
  await page.goto('/login')
  await page.getByLabel('Email Address').fill(`nobody-${project.name}@example.test`)
  await page.getByLabel('Password', { exact: true }).fill('not-the-password')
  await page.getByRole('button', { name: 'Sign In' }).click()
  await expect(page.getByText('Invalid email or password')).toBeVisible()
  await expectUsable(page)

  await page.goto('/superadmin')
  await page.getByRole('button', { name: 'Access System' }).click()
  await expect(page.getByText('Credentials required')).toBeVisible()
})
