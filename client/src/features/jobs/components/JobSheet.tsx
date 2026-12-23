import { Overlay } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { PRINT_STYLES } from './sheet/printStyles'
import { SheetBack } from './sheet/SheetBack'
import { SheetFront } from './sheet/SheetFront'

export function JobSheet({ job, onClose }: { job: JobCard; onClose: () => void }) {
  return (
    <Overlay
      id="job-intake-wrapper"
      title={`Job sheet ${job.jobNo}`}
      onClose={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4 print:p-0"
    >
      <style>{PRINT_STYLES}</style>
      <SheetFront job={job} />
      <SheetBack job={job} />
      <div className="no-print mt-5 flex justify-end gap-3">
        <button type="button" className="btn-outline px-4 py-2" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn-primary px-4 py-2" onClick={() => window.print()}>
          Print
        </button>
      </div>
    </Overlay>
  )
}
