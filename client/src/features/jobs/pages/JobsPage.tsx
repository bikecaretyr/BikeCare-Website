import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { usePagedList } from '@/shared/api/usePagedList'
import { Pagination, QueryState } from '@/shared/ui'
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
    <div className={isEmployee ? 'space-y-3' : 'space-y-5 max-w-7xl'}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title mb-0">{isEmployee ? '📋 Job List' : 'Jobs'}</h1>
        {!isEmployee && (
          <button type="button" className="btn-primary" onClick={() => setDialog({ kind: 'new' })}>
            + New Job
          </button>
        )}
      </div>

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
          emptyIcon="📋"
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
