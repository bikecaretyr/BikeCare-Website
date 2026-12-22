import { Warehouse } from 'lucide-react'
import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { BranchSelect } from '@/features/branches'
import { useSave } from '@/shared/api/useSave'
import { useConfirm } from '@/shared/hooks/useConfirm'
import { Modal, QueryState } from '@/shared/ui'
import { removeShelf, type Shelf } from '../api'
import { useShelves } from '../queries'
import { ShelfRow } from './ShelfRow'

/** Managers and admins rename or remove the shelves of a branch */
export function ShelvesModal({ initialBranch, onClose }: { initialBranch?: string; onClose: () => void }) {
  const { isGlobal, branchId: ownBranch } = useAccess()
  const [chosen, setChosen] = useState(initialBranch ?? '')
  const branchId = isGlobal ? chosen : ownBranch
  const { data: shelves = [], isLoading, error, refetch } = useShelves(branchId)
  const { confirm, ConfirmDialog } = useConfirm()
  const remove = useSave({
    mutationFn: (shelf: Shelf) => removeShelf(shelf._id),
    invalidates: ['shelves', 'parts'],
    success: data => data.message,
  })

  const confirmRemove = async (shelf: Shelf) => {
    const parts = shelf.parts === 1 ? 'The 1 part on it stays' : `The ${shelf.parts} parts on it stay`
    const confirmed = await confirm({
      title: 'Remove shelf?',
      message: `Remove shelf "${shelf.name}"?${shelf.parts ? ` ${parts} in inventory, without a shelf.` : ''}`,
      danger: true,
    })
    if (confirmed) remove.mutate(shelf)
  }

  return (
    <>
      <Modal open onClose={onClose} title="Shelves">
        <div className="space-y-3">
          <p className="text-xs text-muted">To add a shelf, type its name on a part. Renaming moves its parts along.</p>
          {isGlobal && <BranchSelect value={chosen} onChange={setChosen} />}
          {branchId && (
            <QueryState
              isLoading={isLoading}
              error={error}
              onRetry={refetch}
              isEmpty={shelves.length === 0}
              emptyIcon={<Warehouse size={26} />}
              emptyText="No shelves yet"
            >
              <div className="divide-y divide-border">
                {shelves.map(shelf => (
                  <div key={shelf._id} className="py-2">
                    <ShelfRow shelf={shelf} onRemove={() => confirmRemove(shelf)} />
                  </div>
                ))}
              </div>
            </QueryState>
          )}
        </div>
      </Modal>
      {ConfirmDialog}
    </>
  )
}
