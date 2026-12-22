import { expect, test } from '@playwright/test'
import { expectUsable } from './helpers'

test('the website fits the screen and takes a booking', async ({ page }, { project }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Expert Care')
  await expect(page.getByRole('heading', { name: 'General Service' })).toBeVisible()
  await expectUsable(page)

  const form = page.locator('#booking form')
  await form.getByLabel('Name').fill('Test Rider')
  await form.getByLabel('Phone').fill(`98765${String(Date.now()).slice(-5)}`)
  await form.getByLabel('Vehicle No').fill(`TN48${project.name.slice(0, 2)}0001`)
  await form.getByRole('button', { name: 'Submit Booking Request' }).click()
  await expect(page.getByText('Booking Submitted!')).toBeVisible()
})

test('tracking says when a vehicle is not found', async ({ page }) => {
  await page.goto('/#track')
  const section = page.locator('#track')
  await section.getByLabel('Vehicle Number').fill('TN00ZZ0000')
  await section.getByRole('button', { name: 'Check Status' }).click()
  await expect(section.getByRole('alert')).toBeVisible()
})

test('the sign-in pages are accessible', async ({ page }) => {
  for (const path of ['/login', '/superadmin']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectUsable(page)
  }
})

test('every branch and the head office open in Google Maps', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('#branches li')
  await expect(cards.first()).toBeVisible()
  const links = cards.getByRole('link', { name: /^Directions to/ })
  await expect(links).toHaveCount(await cards.count())
  await expect(links.first()).toHaveAttribute('href', /^https:\/\/\S+/)
  await expect(page.locator('#contact').getByRole('link', { name: /Thuraiyur/ })).toHaveAttribute(
    'href',
    /google\.com\/maps/
  )
})
