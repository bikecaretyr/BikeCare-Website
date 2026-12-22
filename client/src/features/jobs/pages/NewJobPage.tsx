import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { createJob, type JobInput } from '../api'
import { JobForm } from '../components/JobForm'
import { JobSheet } from '../components/JobSheet'

export function NewJobPage() {
  const navigate = useNavigate()
  const [intakeJob, setIntakeJob] = useState<JobCard | null>(null)

  async function submit(input: JobInput) {
    const d = await createJob(input)
    toast(`Job card ${d.job.jobNo} created!`, 'success')
    setIntakeJob(d.job)
  }

  return (
    <div className="space-y-4">
      <div className="page-title">🔧 New Job Card</div>
      <div className="card">
        <div className="card-header">
          <span className="card-title">Vehicle & Customer</span>
        </div>
        <JobForm initialData={{}} onSubmit={submit} allowSpares={false} />
      </div>
      {intakeJob && (
        <JobSheet
          job={intakeJob}
          onClose={() => {
            setIntakeJob(null)
            navigate('/portal/jobs')
          }}
        />
      )}
    </div>
  )
}
