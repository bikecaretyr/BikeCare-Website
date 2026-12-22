import { CollectPaymentModal } from '@/features/billing'
import { useSave } from '@/shared/api/useSave'
import type { JobCard, PaymentInput } from '@/shared/types'
import { payJob } from '../api'
import { JOB_KEYS } from '../jobRules'

interface CollectJobPaymentProps {
  job: JobCard
  onClose: () => void
  onCollected?: (job: JobCard) => void
}

export function CollectJobPayment({ job, onClose, onCollected }: CollectJobPaymentProps) {
  const collect = useSave({
    mutationFn: (payment: PaymentInput) => payJob(job._id, payment),
    invalidates: JOB_KEYS,
    success: 'Payment updated',
    onSuccess: data => {
      onCollected?.(data.job)
      onClose()
    },
  })

  return (
    <CollectPaymentModal
      title={`Collect Payment — ${job.jobNo}`}
      total={job.totalAmount}
      paid={job.paidAmount}
      balance={job.balanceAmount}
      onCollect={collect.mutateAsync}
      onClose={onClose}
    />
  )
}
