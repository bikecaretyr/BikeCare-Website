import type { ReactNode } from 'react'

/** Search and filters above a list: stacked on phones, one row when there is room */
export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div
      role="search"
      className="card grid grid-cols-2 gap-2 p-3 sm:flex sm:flex-wrap sm:items-center [&>*:first-child]:col-span-2 [&>*:first-child]:flex-1 [&>*:first-child]:basis-56 [&>select]:sm:w-auto"
    >
      {children}
    </div>
  )
}
