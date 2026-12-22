import { Store } from 'lucide-react'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Modal, PageHeader, QueryState } from '@/shared/ui'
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
    <div className="space-y-4">
      <PageHeader
        title="Branches"
        actions={
          <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
            <Plus size={16} aria-hidden />
            Add Branch
          </button>
        }
      />

      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={branches.length === 0}
        emptyIcon={<Store size={26} />}
        emptyText="No branches yet"
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
