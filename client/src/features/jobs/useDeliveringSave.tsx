import { useState } from 'react'
import { useSave } from '@/shared/api/useSave'
import type { JobCard } from '@/shared/types'
import type { JobInput } from './api'
import { DeliveryPrompt } from './components/DeliveryPrompt'
import { owesOnDelivery } from './delivery'
import { JOB_KEYS } from './jobRules'

interface DeliveringSave {
  /** The job being edited, as last saved. Without it the save creates one */
  job?: JobCard
  save: (input: JobInput) => Promise<JobCard>
  /** Refreshed as well as the job's own lists */
  invalidates?: string[]
  success: (job: JobCard) => string
  onDone: (job: JobCard) => void
}

/** Saves a job form; a delivery with money owed is first saved as not delivered, then asks what to do */
export function useDeliveringSave({ job, save, invalidates = [], success, onDone }: DeliveringSave) {
  const [held, setHeld] = useState<JobCard | null>(null)
  const saving = useSave({
    mutationFn: async (input: JobInput) => {
      if (!owesOnDelivery(job, input)) return { job: await save(input), held: false }
      // A new job waits as Ready; an existing one keeps the status it has
      return { job: await save({ ...input, status: job ? undefined : 'Ready' }), held: true }
    },
    invalidates: [...JOB_KEYS, ...invalidates],
    success: data => success(data.job),
    onSuccess: data => (data.held ? setHeld(data.job) : onDone(data.job)),
  })

  return {
    submit: async (input: JobInput) => void (await saving.mutateAsync(input)),
    prompt: held && <DeliveryPrompt job={held} onDone={onDone} />,
  }
}
