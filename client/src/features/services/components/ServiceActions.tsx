import { useSave } from '@/shared/api/useSave'
import { useConfirm } from '@/shared/hooks/useConfirm'
import { toast } from '@/shared/ui'
import type { Service } from '@/shared/types'
import { activateService, deactivateService, removeService } from '../api'

interface Change {
  run: (id: string) => Promise<unknown>
  done: string
  tone?: 'success' | 'warn'
}

export function ServiceActions({ service, onEdit }: { service: Service; onEdit: (service: Service) => void }) {
  const { confirm, ConfirmDialog } = useConfirm()
  const change = useSave({
    mutationFn: ({ run }: Change) => run(service._id),
    invalidates: ['services'],
    onSuccess: (_, { done, tone = 'success' }) => toast(done, tone),
  })

  const remove = async () => {
    const confirmed = await confirm({
      title: 'Delete service?',
      message: `Permanently delete "${service.name}"? This cannot be undone.`,
      danger: true,
    })
    if (confirmed) change.mutate({ run: removeService, done: 'Service deleted' })
  }

  const button = (label: string, style: string, onClick: () => void) => (
    <button type="button" className={`${style} px-2 py-1 text-xs`} disabled={change.isPending} onClick={onClick}>
      {label}
    </button>
  )

  return (
    <div className="flex gap-1.5 flex-wrap">
      {button('Edit', 'btn-outline', () => onEdit(service))}
      {service.isActive ? (
        button('Deactivate', 'btn-danger', () =>
          change.mutate({ run: deactivateService, done: 'Service deactivated', tone: 'warn' })
        )
      ) : (
        <>
          {button('Activate', 'btn-success', () => change.mutate({ run: activateService, done: 'Service activated' }))}
          {button('Delete', 'btn-danger', remove)}
        </>
      )}
      {ConfirmDialog}
    </div>
  )
}
