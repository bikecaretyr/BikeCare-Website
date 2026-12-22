import { useEffect, useRef, type ReactNode } from 'react'

// Dialogs can open on top of each other; Escape closes only the last one
const openDialogs: symbol[] = []

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  wide?: boolean
}) {
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!open) return
    const id = Symbol('dialog')
    openDialogs.push(id)
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openDialogs[openDialogs.length - 1] === id) close.current()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      openDialogs.splice(openDialogs.indexOf(id), 1)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  if (!open) return null
  return (
    <div
      className="fixed inset-0 !m-0 bg-black/80 z-50 flex items-center justify-center p-0 sm:p-4"
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={`bg-surface border border-border rounded-none sm:rounded-xl p-4 sm:p-6 w-full ${wide ? 'sm:max-w-6xl' : 'sm:max-w-lg'} min-h-screen sm:min-h-0 max-h-screen sm:max-h-[92vh] overflow-y-auto shadow-2xl`}
      >
        <div className="card-header sticky top-0 bg-surface z-10">
          <span className="font-heading text-base font-semibold">{title}</span>
          <button
            type="button"
            aria-label="Close"
            className="text-gray-400 hover:text-red-400 transition-colors text-lg leading-none"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
