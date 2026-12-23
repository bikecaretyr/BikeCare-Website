import { expect, test } from '@playwright/test'
import { ADMIN, expectUsable, signIn } from './helpers'

// The installed app's worker would otherwise answer for the blocked call
test.use({ serviceWorkers: 'block' })

const SUMMARY = '**/api/notifications/summary'

test('the bell says when its check is failing, and keeps what it had', async ({ page }) => {
  await page.route(SUMMARY, route => route.abort())
  await signIn(page, ADMIN)
  const failing = page.getByRole('button', { name: /could not be updated/ })
  await expect(failing).toBeVisible()
  await failing.click()
  await expect(page.getByRole('alert')).toContainText('Cannot reach the server')
  await expectUsable(page)

  await page.unroute(SUMMARY)
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByText('No notifications')).toBeVisible()
  await expect(failing).toHaveCount(0)

  // Failing again after a good load
  await page.route(SUMMARY, route => route.abort())
  await page.getByRole('button', { name: 'Mark all read' }).click()
  await expect(failing).toBeVisible()
  await failing.click()
  await expect(page.getByRole('alert')).toContainText('Cannot reach the server')
  await expect(page.getByText('No notifications')).toBeVisible()
  await expectUsable(page)
})
