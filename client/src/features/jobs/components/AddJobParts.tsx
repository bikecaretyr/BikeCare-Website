import { useState } from 'react'
import { PartsPicker } from '@/features/inventory'
import { useSave } from '@/shared/api/useSave'
import { Spinner } from '@/shared/ui'
import type { JobCard, SpareItem } from '@/shared/types'
import { addJobSpares } from '../api'
import { branchIdOf, JOB_KEYS } from '../jobRules'

export function AddJobParts({ job, onAdded }: { job: JobCard; onAdded: (job: JobCard) => void }) {
  const [lines, setLines] = useState<SpareItem[]>([])
  const add = useSave({
    mutationFn: (sparesUsed: SpareItem[]) => addJobSpares(job._id, sparesUsed),
    invalidates: JOB_KEYS,
    success: 'Parts added to job',
    onSuccess: data => {
      setLines([])
      onAdded(data.job)
    },
  })

  return (
    <div className="bg-surface-2 rounded-lg p-3 space-y-3">
      <div className="text-sm font-semibold text-gray-100">Add Parts to Job</div>
      <p className="text-xs text-gray-400">Search branch stock and add selected vendor batches to this job.</p>
      <PartsPicker branchId={branchIdOf(job)} lines={lines} onChange={setLines} />
      <div className="flex justify-end">
        <button
          type="button"
          className="btn-primary px-4 py-2"
          onClick={() => add.mutate(lines)}
          disabled={!lines.length || add.isPending}
        >
          {add.isPending ? <Spinner size="sm" /> : 'Add parts to job'}
        </button>
      </div>
    </div>
  )
}
