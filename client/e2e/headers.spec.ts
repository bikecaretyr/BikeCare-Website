// The website's security headers come from client/vercel.json, which only Vercel reads.
// These put them on the built app and fail on anything the policy blocks
import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { EMPLOYEE, signIn, visit } from './helpers'

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
const site: { key: string; value: string }[] = config.headers.find(
  (rule: { source: string }) => rule.source === '/(.*)'
).headers
const HEADERS = Object.fromEntries(site.map(header => [header.key.toLowerCase(), header.value]))

test.use({ serviceWorkers: 'block' })

async function withSiteHeaders(page: Page) {
  const blocked: string[] = []
  await page.route('**/*', async route => {
    if (route.request().resourceType() !== 'document') return route.continue()
    const response = await route.fetch()
    await route.fulfill({ response, headers: { ...response.headers(), ...HEADERS } })
  })
  page.on('console', message => {
    if (message.text().includes('Content Security Policy')) blocked.push(message.text())
  })
  return blocked
}

test('the website’s policy blocks nothing the app needs', async ({ page }, { project }) => {
  const blocked = await withSiteHeaders(page)

  await page.goto('/')
  await expect(page.locator('#branches li').first()).toBeVisible()
  await expect(page.locator('html')).toHaveClass(/dark/) // the theme script ran

  await signIn(page, EMPLOYEE)
  await visit(page, '/portal/new-job')
  await page.getByRole('textbox', { name: 'Vehicle Number' }).fill(`TN77${project.name.slice(0, 2)}0001`)
  await page.getByLabel('Brand').selectOption('Honda')
  await page.getByRole('button', { name: 'Create Job Card' }).click()
  // The printable job sheet
  await expect(page.getByRole('dialog', { name: /Job sheet/ })).toBeVisible()

  expect(blocked).toEqual([])
})
