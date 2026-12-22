import { Bike } from 'lucide-react'
import { BUSINESS } from '@/shared/constants'

export function Brand({ subtitle, compact }: { subtitle: string; compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-orange-600 text-black">
        <Bike size={20} aria-hidden />
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="truncate font-heading text-lg font-bold uppercase leading-none">{BUSINESS.shortName}</div>
          <div className="mt-0.5 text-[10px] uppercase tracking-widest text-subtle">{subtitle}</div>
        </div>
      )}
    </div>
  )
}
