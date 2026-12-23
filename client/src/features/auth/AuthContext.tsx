import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { clearToken, isSignedOut, refreshSession, setToken } from '@/shared/api/http'
import { toast } from '@/shared/ui'
import type { User } from '@/shared/types'
import * as api from './api'

interface AuthState {
  user: User | null
  loading: boolean
  /** Why the server could not say whether there is a session */
  unreachable: Error | null
  retry: () => void
  login: (email: string, password: string) => Promise<User>
  superAdminLogin: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [unreachable, setUnreachable] = useState<Error | null>(null)
  const queryClient = useQueryClient()

  // Having no session is normal, e.g. for visitors to the public site
  const restore = useCallback(() => {
    refreshSession()
      .then(api.getMe)
      .then(d => setUser(d.user))
      .catch((error: Error) => (isSignedOut(error) ? clearToken() : setUnreachable(error)))
      .finally(() => setLoading(false))
  }, [])

  // App start-up, not a screen's data: it is done once, and again only when the user retries
  useEffect(restore, [restore])

  const retry = () => {
    setUnreachable(null)
    setLoading(true)
    restore()
  }

  const start = ({ accessToken, user }: { accessToken: string; user: User }) => {
    queryClient.clear() // never show one user's cached data to the next
    setToken(accessToken)
    setUnreachable(null)
    setUser(user)
    return user
  }

  const login = async (email: string, password: string) => start(await api.login(email, password))

  const superAdminLogin = async (username: string, password: string) => {
    start(await api.superAdminLogin(username, password))
  }

  const logout = async () => {
    try {
      await api.logout()
    } catch {
      toast('Signed out here, but the server could not be reached', 'warn')
    }
    clearToken()
    queryClient.clear()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, unreachable, retry, login, superAdminLogin, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be inside AuthProvider')
  return context
}
