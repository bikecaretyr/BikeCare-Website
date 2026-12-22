import { Bike } from 'lucide-react'

export function Logo() {
  return (
    <a href="/" className="flex items-center gap-3">
      <span className="flex h-10 w-10 -skew-x-6 items-center justify-center rounded-md bg-gradient-to-br from-brand to-orange-600 text-black">
        <Bike size={22} aria-hidden />
      </span>
      <span>
        <span className="display block text-xl">Balaji Motors</span>
        <span className="block text-[10px] uppercase tracking-[0.3em] text-brand-ink">Bike Care</span>
      </span>
    </a>
  )
}
