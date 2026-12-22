import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useForcedTheme } from '@/shared/theme'
import { BikeArt } from '@/shared/ui'

/** The frame of both sign-in pages */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  useForcedTheme('dark')

  return (
    <div className="grid min-h-dvh bg-bg text-fg lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-surface p-12 lg:flex">
        <div aria-hidden className="grid-glow absolute inset-0" />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-40 h-[36rem] w-[36rem] rounded-full bg-orange-600/20 blur-[120px]"
        />
        <p className="display relative text-7xl">
          Balaji Motors
          <span className="block text-brand-ink">Bike Care</span>
        </p>
        <BikeArt className="relative mx-auto w-full max-w-xl" />
        <div aria-hidden className="hazard relative h-2 w-40" />
      </div>
      <main className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm animate-rise-in">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-brand-ink">
            <ArrowLeft size={16} aria-hidden />
            Customer site
          </Link>
          <h1 className="display text-5xl">{title}</h1>
          <p className="mb-8 mt-2 text-sm text-muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  )
}
