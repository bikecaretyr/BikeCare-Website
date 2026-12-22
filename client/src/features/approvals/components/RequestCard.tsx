import type { ReactNode } from 'react'
import { StatusBadge } from '@/shared/ui'
import type { ApprovalRequest } from '@/shared/types'
import { ChangeList } from './ChangeList'
import { subject, typeLabel } from './request'

interface RequestCardProps {
  request: ApprovalRequest
  /** Who sent it and when */
  children: ReactNode
  noteLabel: string
  action?: ReactNode
}

export function RequestCard({ request, children, noteLabel, action }: RequestCardProps) {
  const about = subject(request)
  return (
    <div className="card p-3 sm:p-4 space-y-3 hover:border-amber/25 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0 break-words">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber">{typeLabel(request.type)}</span>
            <StatusBadge status={request.status} />
          </div>
          {about && <div className="text-sm font-medium">{about}</div>}
          {children}
          {request.reviewNote && (
            <div
              className={`text-xs mt-1 px-2 py-1 rounded ${request.status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}
            >
              {noteLabel}: {request.reviewNote}
            </div>
          )}
        </div>
        {action}
      </div>
      <ChangeList request={request} />
    </div>
  )
}
