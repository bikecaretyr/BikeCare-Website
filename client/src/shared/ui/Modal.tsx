import { useEffect, type ReactNode } from 'react'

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
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-0 sm:p-4"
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
