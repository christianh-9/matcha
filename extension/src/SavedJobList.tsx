import type { JobStatus, SavedJob } from './savedJobs'
import StatusSelect from './StatusSelect'

type Props = {
  jobs: SavedJob[]
  onStatusChange: (url: string, status: JobStatus) => void
  onRemove: (url: string) => void
}

export default function SavedJobList({ jobs, onStatusChange, onRemove }: Props) {
  if (jobs.length === 0) {
    return null
  }

  return (
    <section>
      <h2>Saved jobs ({jobs.length})</h2>
      <ul className="job-list">
        {jobs.map((job) => (
          <li key={job.url}>
            <a href={job.url} target="_blank" rel="noreferrer">
              {job.title}
            </a>{' '}
            · {job.company}
            <div className="job-actions">
              <StatusSelect
                label={`Status for ${job.title}`}
                status={job.status}
                onChange={(status) => onStatusChange(job.url, status)}
              />
              <button
                type="button"
                aria-label={`Remove ${job.title}`}
                onClick={() => onRemove(job.url)}
              >
                ×
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
