import { PageHeader } from '@/shared/ui'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSave } from '@/shared/api/useSave'
import type { JobCard } from '@/shared/types'
import { createJob } from '../api'
import { JobForm } from '../components/JobForm'
import { JobSheet } from '../components/JobSheet'
import { JOB_KEYS } from '../jobRules'

export function NewJobPage() {
  const navigate = useNavigate()
  const [intakeJob, setIntakeJob] = useState<JobCard | null>(null)
  const create = useSave({
    mutationFn: createJob,
    invalidates: JOB_KEYS,
    success: data => `Job card ${data.job.jobNo} created!`,
    onSuccess: data => setIntakeJob(data.job),
  })

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader title="New Job Card" />
      <div className="card">
        <div className="card-header">
          <span className="card-title">Vehicle & Customer</span>
        </div>
        <div className="p-4">
          <JobForm
            initialData={{}}
            onSubmit={async input => void (await create.mutateAsync(input))}
            allowSpares={false}
          />
        </div>
      </div>
      {intakeJob && <JobSheet job={intakeJob} onClose={() => navigate('/portal/jobs')} />}
    </div>
  )
}
