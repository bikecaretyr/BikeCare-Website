import { LogoMark } from '@/shared/ui'

export function Logo() {
  return (
    <a href="/" className="flex items-center gap-3">
      <LogoMark className="h-11 w-14" />
      <span>
        <span className="display block text-xl">Balaji Motors</span>
        <span className="block text-[10px] uppercase tracking-[0.3em] text-brand-ink">Bike Care</span>
      </span>
    </a>
  )
}
