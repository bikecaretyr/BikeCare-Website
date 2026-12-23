import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, Modal, Spinner } from '@/shared/ui'
import type { ApprovalRequest } from '@/shared/types'
import { reviewApproval } from '../api'
import { ChangeList } from './ChangeList'
import { subject, typeLabel } from './request'

export function ReviewModal({ request, onClose }: { request: ApprovalRequest; onClose: () => void }) {
  const [note, setNote] = useState('')
  const review = useSave({
    mutationFn: (action: 'approve' | 'reject') => reviewApproval(request._id, action, note),
    // Approving changes the job or part the request was about
    invalidates: ['approvals', 'jobs', 'parts', 'credits', 'reports', 'notifications'],
    success: data => data.message,
    onSuccess: onClose,
  })
  const about = subject(request)

  return (
    <Modal open onClose={onClose} title="Review Request">
      <div className="space-y-4">
        <div className="bg-surface-2 rounded-lg p-3 text-sm space-y-1 break-words">
          <div>
            <span className="text-subtle">Type: </span>
            <span className="font-bold uppercase text-brand-ink">{typeLabel(request.type)}</span>
          </div>
          {about && <div className="font-medium">{about}</div>}
          <div>
            <span className="text-subtle">From: </span>
            {request.requestedBy?.name} ({request.requestedBy?.role})
          </div>
          {request.reason && (
            <div>
              <span className="text-subtle">Reason: </span>
              {request.reason}
            </div>
          )}
        </div>
        <ChangeList request={request} />
        <Field label="Note (optional)">
          <textarea
            className="input resize-none"
            rows={2}
            placeholder="Reason for approval or rejection..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </Field>
        <FormActions>
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => review.mutate('reject')}
            disabled={review.isPending}
          >
            <X size={15} aria-hidden />
            Reject
          </button>
          <button
            type="button"
            className="btn-success"
            onClick={() => review.mutate('approve')}
            disabled={review.isPending}
          >
            {review.isPending ? (
              <Spinner size="sm" />
            ) : (
              <>
                <Check size={15} aria-hidden />
                Approve
              </>
            )}
          </button>
        </FormActions>
      </div>
    </Modal>
  )
}
