import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { http, isSignedOut, setToken } from './http'

const answer = (status: number, body: object = {}) => new Response(JSON.stringify(body), { status })

/** The first call finds the token expired; `renewal` is what asking for a new one gets */
function expiredSession(renewal: () => Promise<Response>) {
  const fetch = vi.fn((url: string) => (url.endsWith('/auth/refresh') ? renewal() : Promise.resolve(answer(401))))
  vi.stubGlobal('fetch', fetch)
}

const failure = () =>
  http.get('/jobs').then(
    () => expect.unreachable(),
    (error: unknown) => error
  )

beforeEach(() => {
  setToken('old')
  vi.stubGlobal('location', { href: '/admin/jobs' })
})
afterEach(() => vi.unstubAllGlobals())

test('a session the server refuses to renew goes to the sign-in page', async () => {
  expiredSession(async () => answer(401, { message: 'Invalid refresh token.' }))
  expect(isSignedOut(await failure())).toBe(true)
  expect(window.location.href).toBe('/login')
})

test.each([
  ['a server error', async () => answer(503, { message: 'Database unavailable' }), 'Database unavailable'],
  ['no connection', () => Promise.reject(new TypeError('Failed to fetch')), 'Cannot reach the server'],
])('%s while renewing keeps the page and the session', async (_, renewal, message) => {
  expiredSession(renewal)
  const error = await failure()
  expect(isSignedOut(error)).toBe(false)
  expect(error).toMatchObject({ message })
  expect(window.location.href).toBe('/admin/jobs')
})
