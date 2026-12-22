import { Clock, MapPin, Phone, ReceiptText } from 'lucide-react'
import { useSave } from '@/shared/api/useSave'
import { useConfirm } from '@/shared/hooks/useConfirm'
import { StatusBadge, toast } from '@/shared/ui'
import type { Branch } from '@/shared/types'
import { activateBranch, deactivateBranch, removeBranch } from '../api'

interface BranchCardProps {
  branch: Branch
  onEdit: (branch: Branch) => void
  onGst: (branch: Branch) => void
}

interface Change {
  run: (id: string) => Promise<unknown>
  done: string
  tone?: 'success' | 'warn'
}

function BranchDetails({ branch }: { branch: Branch }) {
  return (
    <div className="text-xs text-muted space-y-0.5 mb-3">
      {branch.address?.street && (
        <div className="flex items-start gap-2">
          <MapPin size={13} aria-hidden className="mt-0.5 shrink-0" />
          {branch.address.street}, {branch.address.city}
        </div>
      )}
      {branch.phone && (
        <div className="flex items-center gap-2">
          <Phone size={13} aria-hidden />
          {branch.phone}
        </div>
      )}
      <div className="flex items-center gap-2">
        <ReceiptText size={13} aria-hidden />
        GSTIN: {branch.gst?.number || 'Not set'}
      </div>
      <div className="flex items-center gap-2">
        <Clock size={13} aria-hidden />
        {branch.workingHours?.open} – {branch.workingHours?.close}
      </div>
    </div>
  )
}

export function BranchCard({ branch, onEdit, onGst }: BranchCardProps) {
  const { confirm, ConfirmDialog } = useConfirm()
  const change = useSave({
    mutationFn: ({ run }: Change) => run(branch._id),
    invalidates: ['branches'],
    onSuccess: (_, { done, tone = 'success' }) => toast(done, tone),
  })

  const confirmed = async (title: string, message: string, action: Change) => {
    if (await confirm({ title, message, danger: true })) change.mutate(action)
  }

  const deactivate = () =>
    confirmed(
      'Deactivate branch?',
      `Deactivate "${branch.name}"? Staff will no longer be able to create jobs for this branch.`,
      { run: deactivateBranch, done: 'Branch deactivated', tone: 'warn' }
    )

  const remove = () =>
    confirmed(
      'Delete branch?',
      `Permanently delete "${branch.name}"? This cannot be undone and will affect all associated records.`,
      { run: removeBranch, done: 'Branch deleted' }
    )

  const button = (label: string, style: string, onClick: () => void) => (
    <button type="button" className={`${style} text-xs px-3 py-1.5`} disabled={change.isPending} onClick={onClick}>
      {label}
    </button>
  )

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="font-heading text-base font-semibold">{branch.name}</div>
          <div className="text-xs text-subtle">{branch.code}</div>
        </div>
        <StatusBadge status={branch.isActive ? 'Active' : 'Inactive'} />
      </div>
      <BranchDetails branch={branch} />
      <div className="flex gap-2 flex-wrap">
        {button('Edit', 'btn-outline', () => onEdit(branch))}
        {button('GST', 'btn-outline', () => onGst(branch))}
        {branch.isActive ? (
          button('Deactivate', 'btn-danger', deactivate)
        ) : (
          <>
            {button('Activate', 'btn-success', () => change.mutate({ run: activateBranch, done: 'Branch activated' }))}
            {button('Delete', 'btn-danger', remove)}
          </>
        )}
      </div>
      {ConfirmDialog}
    </div>
  )
}
