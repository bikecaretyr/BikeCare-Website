export function BarChart({
  data,
  labelKey,
  valueKey,
  prefix = '',
}: {
  data: Record<string, unknown>[]
  labelKey: string
  valueKey: string
  prefix?: string
}) {
  if (!data.length) return <p className="py-6 text-center text-xs text-subtle">No data</p>
  const max = Math.max(...data.map(d => Number(d[valueKey]) || 0))
  return (
    <ul className="mt-2 space-y-2.5">
      {data.slice(0, 8).map((d, i) => {
        const val = Number(d[valueKey]) || 0
        return (
          <li key={i} className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3 text-xs">
            <div className="truncate text-right text-muted">{String(d[labelKey] || '—')}</div>
            <div aria-hidden className="h-2 overflow-hidden rounded bg-surface-3">
              <div
                className="h-full rounded bg-brand transition-all duration-700"
                style={{ width: `${max ? (val / max) * 100 : 0}%` }}
              />
            </div>
            <div className="min-w-16 text-right font-semibold tabular-nums text-fg">
              {prefix}
              {val.toLocaleString()}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
