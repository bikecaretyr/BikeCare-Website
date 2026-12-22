import { useState } from 'react'
import { Modal, QueryState } from '@/shared/ui'
import type { Branch } from '@/shared/types'
import { BranchCard } from '../components/BranchCard'
import { BranchModal } from '../components/BranchModal'
import { GstSettings } from '../components/GstSettings'
import { useBranches } from '../queries'

export function BranchesPage() {
  const { data: branches = [], isLoading, error, refetch } = useBranches()
  const [editing, setEditing] = useState<Branch | 'new' | null>(null)
  const [gstBranch, setGstBranch] = useState<Branch | null>(null)

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title mb-0">🏪 Branches</h1>
        <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
          + Add Branch
        </button>
      </div>

      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={branches.length === 0}
        emptyIcon="🏪"
        emptyText="No branches yet"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          {branches.map(branch => (
            <BranchCard key={branch._id} branch={branch} onEdit={setEditing} onGst={setGstBranch} />
          ))}
        </div>
      </QueryState>

      {editing && <BranchModal branch={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {gstBranch && (
        <Modal open onClose={() => setGstBranch(null)} title={`GST — ${gstBranch.name}`}>
          <GstSettings branch={gstBranch} onSaved={() => setGstBranch(null)} />
        </Modal>
      )}
    </div>
  )
}
