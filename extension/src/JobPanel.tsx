import { useEffect, useState } from 'react'

import { readCurrentJob } from './currentTab'
import type { SavedJob } from './savedJobs'
import type { JobPosting } from './sites/types'

type Props = {
  savedJobs: SavedJob[]
  onSave: (job: JobPosting) => void
}

export default function JobPanel({ savedJobs, onSave }: Props) {
  const [job, setJob] = useState<JobPosting | null | undefined>(undefined)

  useEffect(() => {
    readCurrentJob().then(setJob, () => setJob(null))
  }, [])

  if (job === undefined) {
    return null
  }
  if (job === null) {
    return <p>Open a Greenhouse job posting to save it.</p>
  }
  const saved = savedJobs.find((savedJob) => savedJob.url === job.url)

  return (
    <section>
      <h2>{job.title}</h2>
      <p>
        {job.company} · {job.location}
      </p>
      {saved ? (
        <p role="status">Saved on {new Date(saved.savedAt).toLocaleDateString()}</p>
      ) : (
        <button type="button" onClick={() => onSave(job)}>
          Save job
        </button>
      )}
    </section>
  )
}
