import { canChooseBillType, jobToBill } from '../bills/jobToBill'
import { BillTypeChoice } from './BillTypeChoice'
import { BillViewer } from './BillViewer'
import { JobBillEditor } from './JobBillEditor'
import { useJobBill } from './useJobBill'

interface JobBillProps {
  jobId: string
  onClose: () => void
  readOnly?: boolean
}

export function JobBill({ jobId, onClose, readOnly }: JobBillProps) {
  const { saved, draft, dirty, error, refetch, busy, change, save, plain, setPlain, print } = useJobBill(jobId)

  return (
    <BillViewer
      title={`Bill — ${saved?.jobNo ?? ''}`}
      bill={saved && jobToBill({ ...saved, ...draft }, plain)}
      error={error}
      onRetry={refetch}
      onClose={onClose}
      onPrint={print}
      printDisabled={busy || dirty}
      actions={
        !readOnly && (
          <button className="btn-primary" type="button" onClick={save} disabled={busy || !dirty}>
            Save
          </button>
        )
      }
    >
      {saved && canChooseBillType(saved) && <BillTypeChoice plain={plain} onChange={setPlain} />}
      {dirty && <div className="text-xs text-brand-ink">Save your changes before printing.</div>}
      {draft && !readOnly && <JobBillEditor draft={draft} onChange={change} />}
    </BillViewer>
  )
}
