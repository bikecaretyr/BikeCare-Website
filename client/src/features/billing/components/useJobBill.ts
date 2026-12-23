import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useSave } from '@/shared/api/useSave'
import type { JobCard } from '@/shared/types'
import { getBillJob, issueJobInvoice, updateJobBill, type BillEdit } from '../api'
import { canChooseBillType } from '../bills/jobToBill'

const draftOf = (job: JobCard): BillEdit => ({
  labourCharge: job.labourCharge,
  waterWash: job.waterWash,
  discount: job.discount,
  workDone: job.workDone ?? '',
  sparesUsed: job.sparesUsed ?? [],
  extraItems: job.extraItems ?? [],
})

/** A job's bill being looked at and edited */
export function useJobBill(jobId: string) {
  // Never from the cache: the bill must not show an older copy of the job
  const query = useQuery({
    queryKey: ['jobs', 'bill', jobId],
    queryFn: () => getBillJob(jobId),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
  const [written, setWritten] = useState<JobCard>()
  const [edits, setEdits] = useState<BillEdit | null>(null)
  // Not saved: each printing starts as a tax invoice again
  const [plain, setPlain] = useState(false)

  const saved = written ?? query.data
  const draft = edits ?? (saved && draftOf(saved))
  const dirty = !!saved && !!edits && JSON.stringify(edits) !== JSON.stringify(draftOf(saved))

  const save = useSave({
    mutationFn: async (edit: BillEdit) => {
      await updateJobBill(jobId, { ...edit, extraItems: edit.extraItems.filter(x => x.description.trim()) })
      return getBillJob(jobId)
    },
    invalidates: ['jobs', 'parts', 'credits', 'reports'],
    success: 'Invoice saved',
    onSuccess: job => {
      setWritten(job)
      setEdits(null)
    },
  })

  // Issues the invoice number (where due) before printing
  const print = useSave({
    mutationFn: () => issueJobInvoice(jobId),
    invalidates: ['jobs'],
    onSuccess: job => {
      flushSync(() => setWritten(job))
      window.print()
    },
  })

  return {
    saved,
    draft,
    dirty,
    error: query.error,
    refetch: query.refetch,
    busy: save.isPending || print.isPending,
    change: (changes: Partial<BillEdit>) => draft && setEdits({ ...draft, ...changes }),
    save: () => draft && save.mutate(draft),
    plain,
    setPlain,
    // A plain bill must not give the job an invoice number
    print: () => (saved && plain && canChooseBillType(saved) ? window.print() : print.mutate()),
  }
}
