import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'

type ToastType = 'success' | 'error' | 'warn'
interface ToastMessage {
  id: number
  msg: string
  type: ToastType
}

const LOOK = {
  success: { Icon: CircleCheck, color: 'text-success' },
  error: { Icon: CircleAlert, color: 'text-danger' },
  warn: { Icon: TriangleAlert, color: 'text-brand-ink' },
}

let show: ((msg: string, type: ToastType) => void) | null = null
let lastId = 0

export const toast = (msg: string, type: ToastType = 'success') => show?.(msg, type)

export function ToastProvider() {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    show = (msg, type) => {
      const id = ++lastId
      setToasts(list => [...list, { id, msg, type }])
      setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), 3500)
    }
    return () => {
      show = null
    }
  }, [])

  // Always present, so that screen readers notice what is added to it
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-4 z-[999] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:items-end"
    >
      {toasts.map(({ id, msg, type }) => {
        const { Icon, color } = LOOK[type]
        return (
          <div
            key={id}
            className="flex max-w-sm animate-rise-in items-center gap-2.5 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-fg shadow-pop"
          >
            <Icon size={18} className={`shrink-0 ${color}`} aria-hidden />
            {msg}
          </div>
        )
      })}
    </div>
  )
}
