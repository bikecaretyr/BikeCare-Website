import { expect, test } from '@playwright/test'
import { ADMIN, expectUsable, signIn } from './helpers'

// The installed app's worker would otherwise answer for the blocked call
test.use({ serviceWorkers: 'block' })

const SUMMARY = '**/api/notifications/summary'
// A fixed reply, as other tests leave notifications of their own
const LOADED = {
  unreadCount: 1,
  pendingApprovals: 0,
  pendingBookings: 0,
  overduePurchases: 0,
  notifications: [{ _id: 'n1', title: 'Loaded earlier', message: 'Still here', isRead: false }],
}

test('the bell says when its check is failing, and keeps what it had', async ({ page }) => {
  await page.route(SUMMARY, route => route.abort())
  await signIn(page, ADMIN)
  const failing = page.getByRole('button', { name: /could not be updated/ })
  await expect(failing).toBeVisible()
  await failing.click()
  await expect(page.getByRole('alert')).toContainText('Cannot reach the server')
  await expectUsable(page)

  await page.unroute(SUMMARY)
  await page.route(SUMMARY, route => route.fulfill({ json: LOADED }))
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByText('Loaded earlier')).toBeVisible()
  await expect(failing).toHaveCount(0)

  // Failing again after a good load
  await page.route(SUMMARY, route => route.abort())
  await page.getByRole('button', { name: 'Mark all read' }).click()
  await expect(failing).toBeVisible()
  await failing.click()
  await expect(page.getByRole('alert')).toContainText('Cannot reach the server')
  await expect(page.getByText('Loaded earlier')).toBeVisible()
  await expectUsable(page)
})
