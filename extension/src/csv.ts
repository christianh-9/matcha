import { type SavedJob, STATUS_LABELS } from './savedJobs'

const HEADER = ['Title', 'Company', 'Location', 'Status', 'Saved', 'Applied', 'URL']

function cell(value: string) {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

function day(iso?: string) {
  return iso ? iso.slice(0, 10) : ''
}

export function jobsToCsv(jobs: SavedJob[]): string {
  const rows = jobs.map((job) => [
    job.title,
    job.company,
    job.location,
    STATUS_LABELS[job.status],
    day(job.savedAt),
    day(job.appliedAt),
    job.url,
  ])
  return [HEADER, ...rows].map((row) => row.map(cell).join(',')).join('\r\n')
}
