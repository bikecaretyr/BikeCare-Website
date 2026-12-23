import { ClipboardList } from 'lucide-react'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { usePagedList } from '@/shared/api/usePagedList'
import { PageHeader, Pagination, QueryState } from '@/shared/ui'
import { listJobs } from '../api'
import { JobDialog, type OpenDialog } from '../components/JobDialog'
import { JobFilters, type JobFilterValues } from '../components/JobFilters'
import { JobList } from '../components/JobList'

export function JobsPage() {
  const { isEmployee } = useAccess()
  const [filters, setFilters] = useState<JobFilterValues>({ search: '' })
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const jobs = usePagedList(['jobs', 'paged'], listJobs, filters)

  return (
    <div className={'space-y-4'}>
      <PageHeader
        title={isEmployee ? 'Job List' : 'Job Cards'}
        actions={
          !isEmployee && (
            <button type="button" className="btn-primary" onClick={() => setDialog({ kind: 'new' })}>
              <Plus size={16} aria-hidden />
              New Job
            </button>
          )
        }
      />

      <JobFilters
        filters={filters}
        onChange={changes => setFilters(f => ({ ...f, ...changes }))}
        onRefresh={jobs.refetch}
      />

      <div className={isEmployee ? '' : 'md:card'}>
        <QueryState
          isLoading={jobs.isLoading}
          error={jobs.error}
          onRetry={jobs.refetch}
          isEmpty={!jobs.rows.length}
          emptyIcon={<ClipboardList size={26} />}
          emptyText="No job cards found"
        >
          <JobList jobs={jobs.rows} open={setDialog} />
          <Pagination page={jobs.page} pages={jobs.pages} total={jobs.total} onPage={jobs.setPage} />
        </QueryState>
      </div>

      {dialog && <JobDialog dialog={dialog} open={setDialog} />}
    </div>
  )
}
