import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { Spinner } from '@/shared/ui'
import { useAuth } from '../AuthContext'
import { AuthShell } from '../components/AuthShell'
import { PasswordInput } from '../components/PasswordInput'
import { defaultRoute } from '../defaultRoute'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    <AuthShell title="Staff Login" subtitle="Sign in to Balaji Motors BMS.">
      {signIn.error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {signIn.error.message}
        </div>
      )}

      <form className="space-y-4" onSubmit={submit} noValidate>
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
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary w-full py-3" disabled={signIn.isPending}>
          {signIn.isPending ? <Spinner size="sm" /> : 'Sign In'}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-subtle">
        <Link to="/superadmin" className="hover:text-fg">
          SuperAdmin
        </Link>
      </p>
    </AuthShell>
  )
}
