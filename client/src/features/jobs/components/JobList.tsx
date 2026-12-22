import { useAccess } from '@/features/auth'
import { DataList, StatusBadge } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { fmtDate, fmtMoney } from '@/shared/utils/format'
import { JobActions } from './JobActions'
import { EmployeeJobCard, ManagerJobCard } from './JobCards'
import type { OpenDialog } from './JobDialog'

/** Employees get cards that open the job; managers and admins a table with actions */
export function JobList({ jobs, open }: { jobs: JobCard[]; open: (dialog: OpenDialog) => void }) {
  const { isEmployee } = useAccess()

  if (isEmployee) {
    return (
      <DataList
        layout="cards"
        rows={jobs}
        rowKey={job => job._id}
        columns={[]}
        card={job => <EmployeeJobCard job={job} />}
        onRowClick={job => open({ kind: 'details', job })}
      />
    )
  }

  const actions = (job: JobCard) => <JobActions job={job} open={open} />
  return (
    <DataList
      rows={jobs}
      rowKey={job => job._id}
      card={job => <ManagerJobCard job={job} actions={actions(job)} />}
      columns={[
        { header: 'Job No', cell: job => job.jobNo, className: 'font-semibold text-sm' },
        { header: 'Vehicle', cell: job => job.vehicleNumber },
        { header: 'Customer', cell: job => job.customerName || '—' },
        { header: 'Mechanic', cell: job => job.mechanic },
        { header: 'Date', cell: job => fmtDate(job.serviceInDate) },
        { header: 'Status', cell: job => <StatusBadge status={job.status} /> },
        {
          header: 'Payment',
          cell: job => (
            <div className="space-y-1">
              <StatusBadge status={job.paymentMode} />
              <StatusBadge status={job.paymentStatus} />
            </div>
          ),
        },
        { header: 'Total', cell: job => fmtMoney(job.totalAmount) },
        { header: 'Actions', cell: actions },
      ]}
    />
  )
}
