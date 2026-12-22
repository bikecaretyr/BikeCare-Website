import type { ApprovalRequest } from '@/shared/types'
import { describeChanges } from './request'

const heading = (type: string) => {
  if (type.endsWith('_delete')) return 'Will be deleted'
  return type === 'part_add' ? 'New part' : 'Changes'
}

export function ChangeList({ request }: { request: ApprovalRequest }) {
  const changes = describeChanges(request)
  if (changes.length === 0) return null

  return (
    <div className="bg-[#090b10] border border-border rounded-lg p-3 text-xs space-y-1 break-words">
      <div className="font-semibold uppercase tracking-wider text-gray-500">{heading(request.type)}</div>
      {changes.map(({ label, from, to }) => (
        <div key={label}>
          <span className="text-gray-500">{label}: </span>
          {from !== undefined && <span className={to === undefined ? 'text-gray-300' : 'text-gray-400'}>{from}</span>}
          {from !== undefined && to !== undefined && <span className="text-gray-600"> → </span>}
          {to !== undefined && <span className="font-semibold text-gray-100">{to}</span>}
        </div>
      ))}
    </div>
  )
}
