import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { loadSavedJobs, removeJob, updateJobStatus, saveJob } from './savedJobs'
import { fakeStorage } from './testing/fakeStorage'

const job = {
  title: 'Software Engineer',
  company: 'Acme',
  location: 'New York, NY',
  description: 'Python and React',
  url: 'https://job-boards.greenhouse.io/acme/jobs/1',
}

let storage: ReturnType<typeof fakeStorage>

beforeEach(() => {
  storage = fakeStorage()
  vi.stubGlobal('chrome', { storage: { local: storage.local } })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('starts with no saved jobs', async () => {
  expect(await loadSavedJobs()).toEqual([])
})

test('saves a job with the time it was saved', async () => {
  const now = new Date('2026-12-24T10:00:00Z')

  expect(await saveJob(job, now)).toEqual([
    {
      ...job,
      savedAt: '2026-12-24T10:00:00.000Z',
      status: 'saved',
      statusUpdatedAt: '2026-12-24T10:00:00.000Z',
    },
  ])
  expect(await loadSavedJobs()).toHaveLength(1)
})
test('puts the newest job first', async () => {
  const other = { ...job, url: 'https://job-boards.greenhouse.io/acme/jobs/2' }
  await saveJob(job)

  const jobs = await saveJob(other)

  expect(jobs.map((saved) => saved.url)).toEqual([other.url, job.url])
})

test('does not have the same job twice', async () => {
  await saveJob(job)
  await saveJob(job)

  expect(await loadSavedJobs()).toHaveLength(1)
})

test('gives jobs saved before statuses existed the saved status', async () => {
  storage.stored.jobs = [{ ...job, savedAt: '2026-12-01T10:00:00.000Z' }]

  const [loaded] = await loadSavedJobs()

  expect(loaded.status).toBe('saved')
  expect(loaded.statusUpdatedAt).toBe('2026-12-01T10:00:00.000Z')
})

test('updates the status and records when the job was first applied to', async () => {
  await saveJob(job, new Date('2026-12-01T10:00:00Z'))

  await updateJobStatus(job.url, 'applied', new Date('2026-12-02T10:00:00Z'))
  const [updated] = await updateJobStatus(job.url, 'interview', new Date('2026-12-03T10:00:00Z'))

  expect(updated.status).toBe('interview')
  expect(updated.statusUpdatedAt).toBe('2026-12-03T10:00:00.000Z')
  expect(updated.appliedAt).toBe('2026-12-02T10:00:00.000Z')
})

test('removes a job', async () => {
  await saveJob(job)

  expect(await removeJob(job.url)).toEqual([])
  expect(await loadSavedJobs()).toEqual([])
})
