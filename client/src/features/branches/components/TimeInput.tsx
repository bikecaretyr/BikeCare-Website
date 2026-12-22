import { Clock } from 'lucide-react'
import { useRef } from 'react'
import { Field } from '@/shared/ui'

interface TimeInputProps {
  label: string
  value: string
  onChange: (value: string) => void
}

/** Time box with a visible button for the browser's time picker */
export function TimeInput({ label, value, onChange }: TimeInputProps) {
  const input = useRef<HTMLInputElement>(null)

  const openPicker = () => {
    if (input.current?.showPicker) input.current.showPicker()
    else input.current?.focus()
  }

  return (
    <Field label={label}>
      <div className="relative">
        <input
          ref={input}
          className="input pr-10"
          type="time"
          aria-label={label}
          value={value}
          onChange={e => onChange(e.target.value)}
        />
        <button
          type="button"
          aria-label={`Choose time: ${label}`}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-fg"
          onClick={openPicker}
        >
          <Clock size={16} aria-hidden />
        </button>
      </div>
    </Field>
  )
}
