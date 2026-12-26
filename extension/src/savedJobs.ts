import type { JobPosting } from './sites/types'
export type SavedJob = JobPosting & { savedAt: string }

export async function loadSavedJobs(): Promise<SavedJob[]> {
  const { jobs } = await chrome.storage.local.get<{ jobs?: SavedJob[] }>('jobs')
  return jobs ?? []
}

export async function saveJob(job: JobPosting, now = new Date()): Promise<SavedJob[]> {
  const jobs = await loadSavedJobs()
  if (jobs.some((saved) => saved.url === job.url)) {
    return jobs
  }

  const updated = [{ ...job, savedAt: now.toISOString() }, ...jobs]
  await chrome.storage.local.set({ jobs: updated })
  return updated
}
