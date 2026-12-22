import { useEffect, useState } from 'react'

type ToastType = 'success' | 'error' | 'warn'
interface ToastMessage {
  id: number
  msg: string
  type: ToastType
}

const EDGE = { success: 'border-l-green-500', error: 'border-l-red-500', warn: 'border-l-amber' }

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

  if (!toasts.length) return null
  return (
    <div className="fixed bottom-6 right-5 z-[999] flex flex-col gap-2 pointer-events-none max-w-xs">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold shadow-2xl bg-surface-3 border border-border text-gray-100 animate-[fadeIn_0.2s_ease] border-l-2 ${EDGE[t.type]}`}
        >
          {t.msg}
        </div>
      ))}
    </div>
  )
}
