import { useRegisterSW } from 'virtual:pwa-register/react'
import { RefreshCw } from 'lucide-react'

/** Offers a reload when a new release has been downloaded */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()
  if (!needRefresh) return null

  return (
    <div
      role="status"
      className="no-print fixed inset-x-4 bottom-20 z-[998] flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-4 text-sm text-fg shadow-pop sm:left-auto sm:right-5 sm:w-96"
    >
      <p className="flex-1">A new version is ready.</p>
      <button type="button" className="btn-ghost" onClick={() => setNeedRefresh(false)}>
        Later
      </button>
      <button type="button" className="btn-primary" onClick={() => updateServiceWorker(true)}>
        <RefreshCw size={15} aria-hidden />
        Reload
      </button>
    </div>
  )
}
