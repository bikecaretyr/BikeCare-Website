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
    <div className="bg-bg border border-border rounded-lg p-3 text-xs space-y-1 break-words">
      <div className="font-semibold uppercase tracking-wider text-subtle">{heading(request.type)}</div>
      {changes.map(({ label, from, to }) => (
        <div key={label}>
          <span className="text-subtle">{label}: </span>
          {from !== undefined && <span className={to === undefined ? 'text-muted' : 'text-muted'}>{from}</span>}
          {from !== undefined && to !== undefined && <span className="text-subtle"> → </span>}
          {to !== undefined && <span className="font-semibold text-fg">{to}</span>}
        </div>
      ))}
    </div>
  )
}
