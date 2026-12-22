const BASE = import.meta.env.VITE_API_URL || '/api'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly requestId?: string,
    readonly data?: Record<string, unknown>
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/** The server refusing the session. Any other failure means it could not answer, and the session may well be good */
export const isSignedOut = (error: unknown) => error instanceof ApiError && [401, 403].includes(error.status)

let token = ''
export const setToken = (next: string) => {
  token = next
}
export const clearToken = () => {
  token = ''
}

export interface RequestOptions {
  /** false for public and sign-in calls: no token is sent and the session is never refreshed */
  auth?: boolean
}

function send(method: string, path: string, body: unknown, accessToken: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  return fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'include',
    cache: 'no-store', // a 304 would show stale data after a save
  }).catch(() => {
    throw new ApiError('Cannot reach the server', 0)
  })
}

async function read<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null) // gateway error pages are not JSON
  if (!res.ok || data === null) {
    const requestId = data?.requestId ?? res.headers.get('X-Request-Id') ?? undefined
    throw new ApiError(data?.message || 'Request failed', res.status, requestId, data ?? undefined)
  }
  return data as T
}

let refreshing: Promise<void> | null = null

async function renewToken() {
  const res = await send('POST', '/auth/refresh', undefined, '')
  setToken((await read<{ accessToken: string }>(res)).accessToken)
}

/** Gets a new access token from the refresh cookie. Parallel callers share one request. */
export function refreshSession() {
  refreshing ??= renewToken().finally(() => {
    refreshing = null
  })
  return refreshing
}

async function request<T>(method: string, path: string, body?: unknown, { auth = true }: RequestOptions = {}) {
  if (!auth) return read<T>(await send(method, path, body, ''))

  const sentWith = token
  let res = await send(method, path, body, sentWith)
  if (res.status === 401) {
    try {
      // Another call may have renewed the token while this one was in flight
      if (token === sentWith) await refreshSession()
    } catch (error) {
      if (!isSignedOut(error)) throw error
      clearToken()
      window.location.href = '/login'
      throw new ApiError('Session expired', 401)
    }
    res = await send(method, path, body, token)
  }
  return read<T>(res)
}

export const http = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
  post: <T>(path: string, body: unknown = {}, options?: RequestOptions) => request<T>('POST', path, body, options),
  patch: <T>(path: string, body: unknown = {}, options?: RequestOptions) => request<T>('PATCH', path, body, options),
  del: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('DELETE', path, body, options),
}

/** Query string from the values that are set, e.g. qs({ page: 2, search: '' }) is '?page=2' */
export function qs(params: object = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '' && value !== false) query.append(key, String(value))
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}
