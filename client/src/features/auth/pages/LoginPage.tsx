import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { Spinner } from '@/shared/ui'
import { useAuth } from '../AuthContext'
import { defaultRoute } from '../defaultRoute'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const signIn = useMutation({
    mutationFn: async () => {
      if (!email || !password) throw new Error('Email and password required')
      return login(email, password)
    },
    onSuccess: user => navigate(defaultRoute(user), { replace: true }),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    signIn.mutate()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#090b10] via-surface to-[#0a0d0b] px-4">
      <div className="w-full max-w-sm">
        <div className="card p-8 shadow-2xl">
          <div className="text-center mb-8">
            <Link to="/" className="inline-block" aria-label="Customer site">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber to-orange-600 flex items-center justify-center text-2xl mx-auto mb-4">
                🏍
              </div>
            </Link>
            <h1 className="font-heading text-2xl font-bold">Balaji Motors BMS</h1>
            <p className="text-sm text-gray-400 mt-1">Staff Login</p>
          </div>

          {signIn.error && (
            <div
              role="alert"
              className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm rounded-lg px-4 py-3 mb-4"
            >
              {signIn.error.message}
            </div>
          )}

          <form className="space-y-3" onSubmit={submit} noValidate>
            <div>
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                className="input"
                type="email"
                autoComplete="username"
                placeholder="you@balajimotor.in"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  className="input pr-16"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-2 flex items-center px-2 text-xs font-semibold text-gray-400 hover:text-gray-100"
                  onClick={() => setShowPassword(prev => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full py-2.5 mt-1" disabled={signIn.isPending}>
              {signIn.isPending ? <Spinner size="sm" /> : 'Sign In →'}
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-gray-600 space-x-4">
            <Link to="/" className="hover:text-amber transition-colors">
              ← Customer site
            </Link>
            <Link to="/superadmin" className="hover:text-gray-400 transition-colors">
              SuperAdmin
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
