import { useEffect, useState } from 'react'
import Autofill from './Autofill'
import { readCurrentJob } from './currentTab'
import type { JobStatus, SavedJob } from './savedJobs'
import type { JobPosting } from './sites/types'
import StatusSelect from './StatusSelect'
import MatchSummary from './MatchSummary'
import { isGreenhouseJobUrl } from './sites/greenhouse'
import { isLeverJobUrl } from './sites/lever'

type Props = {
  savedJobs: SavedJob[]
  onSave: (job: JobPosting) => void
  onStatusChange: (url: string, status: JobStatus) => void
}

export default function JobPanel({ savedJobs, onSave, onStatusChange }: Props) {
  const [job, setJob] = useState<JobPosting | null | undefined>(undefined)

  useEffect(() => {
    readCurrentJob().then(setJob, () => setJob(null))
  }, [])

  if (job === undefined) {
    return null
  }
  if (job === null) {
    return <p className="muted">Open a supported job posting to save it.</p>
  }
  const saved = savedJobs.find((savedJob) => savedJob.url === job.url)

  return (
    <section>
      <h2>{job.title}</h2>
      <p className="muted">
        {job.company} · {job.location}
      </p>
      {saved ? (
        <div className="job-actions">
          <StatusSelect
            label="Status"
            status={saved.status}
            onChange={(status) => onStatusChange(job.url, status)}
          />
          {saved.status === 'saved' && (
            <button
              type="button"
              className="primary"
              onClick={() => onStatusChange(job.url, 'applied')}
            >
              Mark as applied
            </button>
          )}
        </div>
      ) : (
        <button type="button" className="primary" onClick={() => onSave(job)}>
          Save job
        </button>
      )}
      {isGreenhouseJobUrl(job.url) || (isLeverJobUrl(job.url) && <Autofill url={job.url} />)}
      {job.description && <MatchSummary description={job.description} />}
    </section>
  )
}
