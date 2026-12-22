import { PageHeader } from '@/shared/ui'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { JobCard } from '@/shared/types'
import { createJob } from '../api'
import { JobForm } from '../components/JobForm'
import { JobSheet } from '../components/JobSheet'
import { useDeliveringSave } from '../useDeliveringSave'

export function NewJobPage() {
  const navigate = useNavigate()
  const [intakeJob, setIntakeJob] = useState<JobCard | null>(null)
  const create = useDeliveringSave({
    save: input => createJob(input).then(data => data.job),
    success: job => `Job card ${job.jobNo} created!`,
    onDone: setIntakeJob,
  })

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader title="New Job Card" />
      <div className="card">
        <div className="card-header">
          <span className="card-title">Vehicle & Customer</span>
        </div>
        <div className="p-4">
          <JobForm initialData={{}} onSubmit={create.submit} allowSpares={false} />
        </div>
      </div>
      {create.prompt}
      {intakeJob && <JobSheet job={intakeJob} onClose={() => navigate('/portal/jobs')} />}
    </div>
  )
}
