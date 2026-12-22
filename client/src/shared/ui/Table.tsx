import type { ReactNode } from 'react'

export function Table({ headers, children, empty }: { headers: string[]; children?: ReactNode; empty?: boolean }) {
  return (
    <div className="max-h-[70dvh] overflow-auto rounded-[inherit]">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-[1] bg-surface-2">
          <tr>
            {headers.map(h => (
              <th
                key={h}
                scope="col"
                className="whitespace-nowrap px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-subtle"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty ? (
            <tr>
              <td colSpan={headers.length} className="px-3 py-10 text-center text-xs text-subtle">
                No records found
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  )
}
