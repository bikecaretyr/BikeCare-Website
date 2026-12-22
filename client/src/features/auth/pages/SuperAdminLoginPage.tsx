import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ShieldAlert } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Spinner } from '@/shared/ui'
import { useAuth } from '../AuthContext'
import { AuthShell } from '../components/AuthShell'
import { PasswordInput } from '../components/PasswordInput'

export function SuperAdminLoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const { superAdminLogin } = useAuth()
  const navigate = useNavigate()

  const signIn = useMutation({
    mutationFn: async () => {
      if (!username || !password) throw new Error('Credentials required')
      await superAdminLogin(username, password)
    },
    onSuccess: () => navigate('/admin/dashboard', { replace: true }),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    signIn.mutate()
  }

  return (
    <AuthShell title="Super Admin" subtitle="Developer access only.">
      <p className="mb-4 flex items-start gap-2 rounded-lg border border-brand/30 bg-brand/10 px-4 py-3 text-xs text-brand-ink">
        <ShieldAlert size={16} aria-hidden className="shrink-0" />
        All access attempts are logged with IP and timestamp
      </p>

      {signIn.error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {signIn.error.message}
        </div>
      )}

      <form className="space-y-4" onSubmit={submit}>
        <div>
          <label className="form-label" htmlFor="superadmin-username">
            Username
          </label>
          <input
            id="superadmin-username"
            name="username"
            className="input"
            type="text"
            autoComplete="username"
            spellCheck={false}
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label className="form-label" htmlFor="superadmin-password">
            Password
          </label>
          <PasswordInput
            id="superadmin-password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary w-full py-3" disabled={signIn.isPending}>
          {signIn.isPending ? <Spinner size="sm" /> : 'Access System'}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-subtle">
        <Link to="/login" className="hover:text-fg">
          Staff Login
        </Link>
      </p>
    </AuthShell>
  )
}
