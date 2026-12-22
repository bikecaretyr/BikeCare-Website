export function Sparkline({ data }: { data: { _id: string; revenue: number }[] }) {
  if (!data.length) return <p className="text-xs text-gray-600 py-4 text-center">No data</p>
  const max = Math.max(...data.map(d => d.revenue))
  return (
    <div>
      <div className="flex items-end gap-0.5 h-16">
        {data.map((d, i) => (
          <div
            key={i}
            title={`${d._id}: ₹${d.revenue.toLocaleString()}`}
            className="flex-1 bg-amber/60 hover:bg-amber rounded-t transition-colors cursor-default"
            style={{ height: `${max ? Math.max(4, (d.revenue / max) * 60) : 4}px` }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-gray-600 mt-1">
        <span>{data[0]?._id}</span>
        <span>{data[data.length - 1]?._id}</span>
      </div>
    </div>
  )
}
