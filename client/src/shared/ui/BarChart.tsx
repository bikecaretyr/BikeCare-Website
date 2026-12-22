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
  if (!data.length) return <p className="text-xs text-gray-600 py-6 text-center">No data</p>
  const max = Math.max(...data.map(d => Number(d[valueKey]) || 0))
  return (
    <div className="space-y-2.5 mt-2">
      {data.slice(0, 8).map((d, i) => {
        const val = Number(d[valueKey]) || 0
        return (
          <div key={i} className="flex items-center gap-3 text-xs">
            <div className="w-28 text-gray-400 truncate text-right">{String(d[labelKey] || '—')}</div>
            <div className="flex-1 bg-surface-3 rounded h-2 overflow-hidden">
              <div
                className="h-full bg-amber rounded transition-all duration-700"
                style={{ width: `${max ? (val / max) * 100 : 0}%` }}
              />
            </div>
            <div className="w-20 text-right font-heading text-sm font-bold text-amber">
              {prefix}
              {val.toLocaleString()}
            </div>
          </div>
        )
      })}
    </div>
  )
}
