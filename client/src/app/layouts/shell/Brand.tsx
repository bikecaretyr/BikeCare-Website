import { BUSINESS } from '@/shared/constants'
import { LogoMark } from '@/shared/ui'

export function Brand({ subtitle, compact }: { subtitle: string; compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <LogoMark className="h-9 w-11" />
      {!compact && (
        <div className="min-w-0">
          <div className="truncate font-heading text-lg font-bold uppercase leading-none">{BUSINESS.shortName}</div>
          <div className="mt-0.5 text-[10px] uppercase tracking-widest text-subtle">{subtitle}</div>
        </div>
      )}
    </div>
  )
}
