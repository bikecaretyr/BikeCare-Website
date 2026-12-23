import AxeBuilder from '@axe-core/playwright'
import { expect, type APIRequestContext, type Page } from '@playwright/test'

export const ADMIN = { email: 'admin@example.test', password: 'e2e-admin-password' }
export const EMPLOYEE = { email: 'employee@balajimotor.in', password: 'e2e-employee-password' }

export async function signIn(page: Page, who: typeof ADMIN) {
  await page.goto('/login')
  await page.getByLabel('Email Address').fill(who.email)
  await page.getByLabel('Password', { exact: true }).fill(who.password)
  await page.getByRole('button', { name: 'Sign In' }).click()
  await page.waitForURL(/dashboard/)
}

/** Moves inside the app, which keeps the signed-in session */
export async function visit(page: Page, path: string) {
  await page.evaluate(to => {
    history.pushState({}, '', to)
    dispatchEvent(new PopStateEvent('popstate'))
  }, path)
}

/** Nothing sticks out sideways and there are no serious accessibility faults */
export async function expectUsable(page: Page) {
  await expect(page.getByRole('status').filter({ hasText: 'Loading' })).toHaveCount(0)
  // Colours are still changing until fades and theme switches have finished
  await page.waitForFunction(() => document.getAnimations().every(animation => animation.playState !== 'running'))
  const overflow = await page.evaluate(() => {
    const boxes = [document.scrollingElement!, document.querySelector('main')!]
    return Math.max(...boxes.map(box => box.scrollWidth - box.clientWidth))
  })
  expect(overflow, 'sideways overflow in pixels').toBeLessThanOrEqual(0)

  const { violations } = await new AxeBuilder({ page }).analyze()
  const serious = violations
    .filter(v => v.impact === 'serious' || v.impact === 'critical')
    .map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`)
  expect(serious).toEqual([])
}

/** Calls the API as the admin, to prepare what a test needs */
export async function adminApi(request: APIRequestContext) {
  const login = await request.post('/api/auth/login', { data: ADMIN })
  const headers = { Authorization: `Bearer ${(await login.json()).accessToken}` }

  const call = async (method: 'get' | 'post' | 'patch', path: string, data?: object) => {
    const response = await request[method](`/api${path}`, { headers, data })
    expect(response.ok(), `${method} ${path}: ${await response.text()}`).toBe(true)
    return response.json()
  }
  const write = (method: 'post' | 'patch') => (path: string, data: object) => call(method, path, data)
  return { get: (path: string) => call('get', path), post: write('post'), patch: write('patch') }
}

/** A part with stock in the employee's branch, under a name of its own */
export async function stockedPart(request: APIRequestContext, partNumber: string) {
  const api = await adminApi(request)
  const { users } = await api.get('/users')
  const employee = users.find((u: { email: string }) => u.email === EMPLOYEE.email)
  const branch = employee.branch._id ?? employee.branch
  const { vendor } = await api.post('/vendors', { name: `Vendor ${partNumber}`, branches: [branch] })
  const { part } = await api.post('/parts', { partNumber, partName: `Part ${partNumber}`, branch })
  await api.post(`/parts/${part._id}/purchase`, { vendorId: vendor._id, qty: 10, purchasePrice: 50, sellingPrice: 80 })
  return { branch, partName: `Part ${partNumber}` }
}
