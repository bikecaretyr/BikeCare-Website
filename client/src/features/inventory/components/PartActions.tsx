export type PartAction = 'stock' | 'batches' | 'edit'

interface PartActionsProps {
  removing: boolean
  onOpen: (action: PartAction) => void
  onRemove: () => void
}

export function PartActions({ removing, onOpen, onRemove }: PartActionsProps) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      <button type="button" className="btn-primary px-2 py-1 text-[10px]" onClick={() => onOpen('stock')}>
        + Stock
      </button>
      <button type="button" className="btn-outline px-2 py-1 text-[10px]" onClick={() => onOpen('batches')}>
        Batches
      </button>
      <button type="button" className="btn-outline px-2 py-1 text-[10px]" onClick={() => onOpen('edit')}>
        Edit
      </button>
      <button type="button" className="btn-danger px-2 py-1 text-[10px]" disabled={removing} onClick={onRemove}>
        Del
      </button>
    </div>
  )
}
