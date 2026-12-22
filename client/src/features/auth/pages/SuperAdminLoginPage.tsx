import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { Spinner } from '@/shared/ui'
import { useAuth } from '../AuthContext'

const LABEL = 'block text-[10px] font-mono font-bold uppercase tracking-widest text-[#3d5e44] mb-1'
const INPUT =
  'w-full bg-[#0a0e10] border border-[#21292e] rounded-lg px-3 py-2.5 text-gray-100 text-sm font-mono outline-none focus:border-[#00c864] focus:ring-2 focus:ring-[#00c864]/10 transition-all placeholder:text-[#3d5e44]'
const GRID_LINES =
  'repeating-linear-gradient(0deg,rgba(0,255,80,.015) 0px,rgba(0,255,80,.015) 1px,transparent 1px,transparent 40px),repeating-linear-gradient(90deg,rgba(0,255,80,.015) 0px,rgba(0,255,80,.015) 1px,transparent 1px,transparent 40px)'

function SuperAdminForm() {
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
    <>
      {signIn.error && (
        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg px-3 py-2 mb-4 font-mono text-center"
        >
          {signIn.error.message}
        </div>
      )}

      <form className="space-y-3" onSubmit={submit}>
        <div>
          <label className={LABEL} htmlFor="superadmin-username">
            Username
          </label>
          <input
            id="superadmin-username"
            name="username"
            className={INPUT}
            type="text"
            autoComplete="username"
            spellCheck={false}
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor="superadmin-password">
            Password
          </label>
          <input
            id="superadmin-password"
            name="password"
            className={INPUT}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="w-full py-2.5 bg-[#00c864] text-[#050709] font-bold text-sm rounded-lg hover:bg-[#00e070] transition-all font-mono tracking-wider disabled:opacity-50 flex items-center justify-center gap-2"
          disabled={signIn.isPending}
        >
          {signIn.isPending ? <Spinner size="sm" /> : 'ACCESS SYSTEM →'}
        </button>
      </form>
    </>
  )
}

export function SuperAdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#050709] via-[#090b10] to-[#050709] px-4">
      {/* Matrix-style grid overlay */}
      <div className="fixed inset-0 pointer-events-none" style={{ backgroundImage: GRID_LINES }} />

      <div className="w-full max-w-sm relative">
        <div
          className="bg-[#0d1117] border border-[#21292e] rounded-xl p-8 shadow-2xl"
          style={{ boxShadow: '0 0 60px rgba(0,200,80,.05)' }}
        >
          <div className="text-center mb-8">
            <div className="text-4xl mb-4">⚡</div>
            <h1 className="font-heading text-2xl font-bold text-[#00c864] tracking-widest">SUPER ADMIN</h1>
            <p className="text-xs text-[#3d5e44] uppercase tracking-widest mt-1 font-mono">Developer Access Only</p>
          </div>

          <div className="bg-red-900/10 border border-red-900/20 rounded-lg px-3 py-2 text-xs text-red-400 text-center mb-5 font-mono">
            ⚠ All access attempts are logged with IP and timestamp
          </div>

          <SuperAdminForm />

          <div className="mt-5 text-center text-xs font-mono text-[#3d5e44] space-x-3">
            <Link to="/login" className="hover:text-[#00c864] transition-colors">
              Staff Login
            </Link>
            <span>·</span>
            <Link to="/" className="hover:text-[#00c864] transition-colors">
              Public Site
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
