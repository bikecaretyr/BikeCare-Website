import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { RecordPurchaseModal } from '@/features/purchases'
import { useSave } from '@/shared/api/useSave'
import { useConfirm } from '@/shared/hooks/useConfirm'
import { DataList } from '@/shared/ui'
import type { Part } from '@/shared/types'
import { removePart } from '../api'
import { BatchesModal } from './BatchesModal'
import { PartActions, type PartAction } from './PartActions'
import { PartCard } from './PartCard'
import { partColumns } from './partColumns'
import { PartFormModal } from './PartFormModal'

/** The parts of one page and, for managers, what can be done with each */
export function PartList({ parts }: { parts: Part[] }) {
  const { isGlobal, canManage } = useAccess()
  const [open, setOpen] = useState<{ action: PartAction; part: Part } | null>(null)
  const { confirm, ConfirmDialog } = useConfirm()
  const remove = useSave({
    mutationFn: (part: Part) => removePart(part._id),
    invalidates: ['parts', 'shelves', 'reports'],
    success: 'Part removed',
  })

  const confirmRemove = async (part: Part) => {
    const confirmed = await confirm({
      title: 'Remove part?',
      message: `Remove "${part.partName}" from inventory? This will soft-delete it and it won't appear in the spares picker.`,
      danger: true,
    })
    if (confirmed) remove.mutate(part)
  }

  const actions = (part: Part) => (
    <PartActions
      removing={remove.isPending}
      onOpen={action => setOpen({ action, part })}
      onRemove={() => confirmRemove(part)}
    />
  )
  const close = () => setOpen(null)

  return (
    <>
      <DataList
        rows={parts}
        rowKey={part => part._id}
        layout={canManage ? 'auto' : 'cards'}
        columns={partColumns(isGlobal, actions)}
        card={part => <PartCard part={part} showBranch={isGlobal} actions={canManage && actions(part)} />}
      />
      {open?.action === 'stock' && <RecordPurchaseModal part={open.part} onClose={close} />}
      {open?.action === 'batches' && <BatchesModal partId={open.part._id} onClose={close} />}
      {open?.action === 'edit' && <PartFormModal part={open.part} onClose={close} />}
      {ConfirmDialog}
    </>
  )
}
