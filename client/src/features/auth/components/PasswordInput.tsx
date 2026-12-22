import { Eye, EyeOff } from 'lucide-react'
import { useState, type InputHTMLAttributes } from 'react'

/** A password box that can show what was typed */
export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false)
  const Icon = shown ? EyeOff : Eye

  return (
    <div className="relative">
      <input {...props} className="input pr-12" type={shown ? 'text' : 'password'} />
      <button
        type="button"
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-subtle hover:text-fg"
        aria-label={shown ? 'Hide password' : 'Show password'}
        onClick={() => setShown(value => !value)}
      >
        <Icon size={18} aria-hidden />
      </button>
    </div>
  )
}
