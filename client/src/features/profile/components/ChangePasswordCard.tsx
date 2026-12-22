import { useState, type FormEvent } from 'react'
import { changePassword } from '@/features/auth'
import { useSave } from '@/shared/api/useSave'
import { toast } from '@/shared/ui'

const FIELDS = [
  ['current', 'Current Password', 'current-password'],
  ['next', 'New Password', 'new-password'],
  ['confirm', 'Confirm Password', 'new-password'],
] as const

const EMPTY = { current: '', next: '', confirm: '' }

export function ChangePasswordCard() {
  const [passwords, setPasswords] = useState(EMPTY)
  const [shown, setShown] = useState({ current: false, next: false, confirm: false })

  const save = useSave({
    mutationFn: () => changePassword({ currentPassword: passwords.current, newPassword: passwords.next }),
    success: 'Password updated!',
    onSuccess: () => setPasswords(EMPTY),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!passwords.current || !passwords.next) toast('All fields required', 'error')
    else if (passwords.next !== passwords.confirm) toast('Passwords do not match', 'error')
    else if (passwords.next.length < 8) toast('Min 8 characters', 'error')
    else save.mutate()
  }

  return (
    <form className="card p-5 space-y-3" onSubmit={submit}>
      <div className="card-title">Change Password</div>
      {FIELDS.map(([field, label, autoComplete]) => (
        <div key={field}>
          <label className="form-label" htmlFor={`password-${field}`}>
            {label}
          </label>
          <div className="relative">
            <input
              id={`password-${field}`}
              className="input pr-20"
              type={shown[field] ? 'text' : 'password'}
              autoComplete={autoComplete}
              placeholder="••••••••"
              value={passwords[field]}
              onChange={e => setPasswords(p => ({ ...p, [field]: e.target.value }))}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-2 text-xs text-gray-600"
              onClick={() => setShown(s => ({ ...s, [field]: !s[field] }))}
            >
              {shown[field] ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
      ))}
      <button type="submit" className="btn-primary w-full" disabled={save.isPending}>
        {save.isPending ? 'Saving...' : 'Update Password'}
      </button>
    </form>
  )
}
