import { useEffect, useState } from 'react'

import {
  JOB_STATUSES,
  type JobStatus,
  loadSavedJobs,
  removeJob,
  type SavedJob,
  STATUS_LABELS,
  updateJobStatus,
} from './savedJobs'
import StatusSelect from './StatusSelect'
import { jobsToCsv } from './csv'

function download(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function formatDate(iso?: string) {
  return iso ? new Date(iso).toLocaleDateString() : '—'
}

export default function Dashboard() {
  const [jobs, setJobs] = useState<SavedJob[]>([])
  const [filter, setFilter] = useState<JobStatus | 'all'>('all')
  const [newestFirst, setNewestFirst] = useState(true)

  useEffect(() => {
    loadSavedJobs().then(setJobs)

    function refresh(changes: Record<string, unknown>) {
      if ('jobs' in changes) {
        loadSavedJobs().then(setJobs)
      }
    }
    chrome.storage.local.onChanged.addListener(refresh)
    return () => chrome.storage.local.onChanged.removeListener(refresh)
  }, [])

  const shown = jobs
    .filter((job) => filter === 'all' || job.status === filter)
    .toSorted((a, b) =>
      newestFirst ? b.savedAt.localeCompare(a.savedAt) : a.savedAt.localeCompare(b.savedAt),
    )

  return (
    <main>
      <h1>matcha</h1>
      <div className="job-actions">
        <label>
          Show
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as JobStatus | 'all')}
          >
            <option value="all">All ({jobs.length})</option>
            {JOB_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]} ({jobs.filter((job) => job.status === status).length})
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => setNewestFirst(!newestFirst)}>
          {newestFirst ? 'Newest first' : 'Oldest first'}
        </button>
        <button
          type="button"
          disabled={shown.length === 0}
          onClick={() => download(jobsToCsv(shown), 'matcha-jobs.csv')}
        >
          Export CSV
        </button>
      </div>
      {shown.length === 0 ? (
        <p className="muted">No saved jobs yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Job</th>
              <th>Company</th>
              <th>Location</th>
              <th>Status</th>
              <th>Saved</th>
              <th>Applied</th>
              <th>
                <span className="visually-hidden">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((job) => (
              <tr key={job.url}>
                <td>
                  <a href={job.url} target="_blank" rel="noreferrer">
                    {job.title}
                  </a>
                </td>
                <td>{job.company}</td>
                <td>{job.location}</td>
                <td>
                  <StatusSelect
                    label={`Status for ${job.title}`}
                    status={job.status}
                    onChange={(status) => void updateJobStatus(job.url, status).then(setJobs)}
                  />
                </td>
                <td>{formatDate(job.savedAt)}</td>
                <td>{formatDate(job.appliedAt)}</td>
                <td>
                  <button
                    type="button"
                    aria-label={`Remove ${job.title}`}
                    onClick={() => void removeJob(job.url).then(setJobs)}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
