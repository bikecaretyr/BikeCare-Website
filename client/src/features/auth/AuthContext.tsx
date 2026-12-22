import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { clearToken, refreshSession, setToken } from '@/shared/api/http'
import { toast } from '@/shared/ui'
import type { User } from '@/shared/types'
import * as api from './api'

interface AuthState {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  superAdminLogin: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const queryClient = useQueryClient()

  // Restore the session on load. Having none is normal, e.g. for visitors to the public site
  useEffect(() => {
    refreshSession()
      .then(api.getMe)
      .then(d => setUser(d.user))
      .catch(() => clearToken())
      .finally(() => setLoading(false))
  }, [])

  const start = ({ accessToken, user }: { accessToken: string; user: User }) => {
    queryClient.clear() // never show one user's cached data to the next
    setToken(accessToken)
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
    <AuthContext.Provider value={{ user, loading, login, superAdminLogin, logout }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be inside AuthProvider')
  return context
}
