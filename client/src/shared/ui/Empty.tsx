import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'

export function Empty({ icon, text = 'Nothing here yet' }: { icon?: ReactNode; text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-center text-subtle">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-2 text-2xl" aria-hidden>
        {icon ?? <Inbox size={26} />}
      </div>
      <p className="text-sm">{text}</p>
    </div>
  )
}
