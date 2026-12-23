import { Check } from 'lucide-react'
import { JOB_STATUSES } from '@/shared/constants'
import type { JobStatus } from '@/shared/types'

const STEPS = JOB_STATUSES.filter(status => status !== 'Cancelled')

/** How far the bike has come, from received to delivered */
export function JobProgress({ status }: { status: JobStatus }) {
  const reached = STEPS.indexOf(status as (typeof STEPS)[number])
  if (reached < 0) return null

  return (
    <ol aria-label="Progress" className="my-4 grid grid-cols-4">
      {STEPS.map((step, i) => (
        <li key={step} aria-current={i === reached ? 'step' : undefined} className="relative text-center">
          {i > 0 && (
            <span
              aria-hidden
              className={`absolute right-1/2 top-3 h-0.5 w-full ${i <= reached ? 'bg-brand' : 'bg-border'}`}
            />
          )}
          <span
            className={`relative mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${i <= reached ? 'bg-brand text-black' : 'border border-border-strong bg-surface text-subtle'}`}
          >
            {i < reached ? <Check size={13} aria-hidden /> : i + 1}
          </span>
          <span className={`mt-1 block text-[11px] ${i === reached ? 'font-bold text-fg' : 'text-subtle'}`}>
            {step}
          </span>
        </li>
      ))}
    </ol>
  )
}
