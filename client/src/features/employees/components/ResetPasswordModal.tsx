import { useState, type FormEvent } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, Modal, Spinner, toast } from '@/shared/ui'
import type { Employee } from '@/shared/types'
import { resetUserPassword } from '../api'

export function ResetPasswordModal({ user, onClose }: { user: Employee; onClose: () => void }) {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const reset = useSave({
    mutationFn: () => resetUserPassword(user._id, password),
    success: 'Password reset',
    onSuccess: onClose,
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 8) toast('Password must be at least 8 characters', 'error')
    else reset.mutate()
  }

  return (
    <Modal open onClose={onClose} title="Reset Password">
      <form onSubmit={submit}>
        <Field label="New Password">
          <div className="relative">
            <input
              className="input pr-16"
              aria-label="New Password"
              type={show ? 'text' : 'password'}
              placeholder="Min 8 chars"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-2 flex items-center px-2 text-xs font-semibold text-gray-400 hover:text-gray-100"
              onClick={() => setShow(value => !value)}
            >
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
        </Field>
        <FormActions>
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-danger" disabled={reset.isPending}>
            {reset.isPending ? <Spinner size="sm" /> : 'Reset'}
          </button>
        </FormActions>
      </form>
    </Modal>
  )
}
