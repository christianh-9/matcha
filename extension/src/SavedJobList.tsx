import type { SavedJob } from './savedJobs'

export default function SavedJobList({ jobs }: { jobs: SavedJob[] }) {
  if (jobs.length === 0) {
    return null
  }

  return (
    <section>
      <ul>
        {jobs.map((job) => (
          <li key={job.url}>
            <a href={job.url} target="_blank" rel="noreferrer">
              {job.title}
            </a>{' '}
            · {job.company}
          </li>
        ))}
      </ul>
    </section>
  )
}
