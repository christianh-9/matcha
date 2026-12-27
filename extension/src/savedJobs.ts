import type { JobPosting } from './sites/types'

export const JOB_STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'] as const

export type JobStatus = (typeof JOB_STATUSES)[number]
export const STATUS_LABELS: Record<JobStatus, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
}

export type SavedJob = JobPosting & {
  savedAt: string
  status: JobStatus
  statusUpdatedAt: string
  appliedAt?: string
}

type StoredJob = JobPosting & { savedAt: string } & Partial<SavedJob>

export function migrateJob(job: StoredJob): SavedJob {
  return {
    ...job,
    status: job.status ?? 'saved',
    statusUpdatedAt: job.statusUpdatedAt ?? job.savedAt,
  }
}

export async function loadSavedJobs(): Promise<SavedJob[]> {
  const { jobs } = await chrome.storage.local.get<{ jobs?: SavedJob[] }>('jobs')
  return (jobs ?? []).map(migrateJob)
}

async function storeJobs(jobs: SavedJob[]): Promise<SavedJob[]> {
  await chrome.storage.local.set({ jobs })
  return jobs
}

export async function saveJob(job: JobPosting, now = new Date()): Promise<SavedJob[]> {
  const jobs = await loadSavedJobs()
  if (jobs.some((saved) => saved.url === job.url)) {
    return jobs
  }

  const time = now.toISOString()
  return storeJobs([{ ...job, savedAt: time, status: 'saved', statusUpdatedAt: time }, ...jobs])
}

export async function updateJobStatus(
  url: string,
  status: JobStatus,
  now = new Date(),
): Promise<SavedJob[]> {
  const time = now.toISOString()
  const jobs = await loadSavedJobs()
  return storeJobs(
    jobs.map((job) =>
      job.url === url
        ? {
            ...job,
            status,
            statusUpdatedAt: time,
            appliedAt: job.appliedAt ?? (status === 'applied' ? time : undefined),
          }
        : job,
    ),
  )
}

export async function removeJob(url: string): Promise<SavedJob[]> {
  const jobs = await loadSavedJobs()
  return storeJobs(jobs.filter((job) => job.url !== url))
}
