import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import JobPanel from './JobPanel'
import type { SavedJob } from './savedJobs'
import fixture from './sites/fixtures/greenhouse-job.html?raw'

const JOB_URL = 'https://job-boards.greenhouse.io/acme/jobs/12345'

const savedJob: SavedJob = {
  title: '',
  company: '',
  location: '',
  description: '',
  url: JOB_URL,
  savedAt: '2026-12-24T10:00:00.000Z',
  status: 'saved',
  statusUpdatedAt: '2026-12-24T10:00:00.000Z',
}

function stubTab(url: string) {
  const executeScript = vi.fn(async () => [{ result: fixture }])
  vi.stubGlobal('chrome', {
    tabs: { query: async () => [{ id: 1, url }] },
    scripting: { executeScript },
  })
  return executeScript
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('shows the job on the current tab and saves it', async () => {
  stubTab(JOB_URL)
  const onSave = vi.fn()

  render(<JobPanel savedJobs={[]} onSave={onSave} onStatusChange={vi.fn()} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Save job' }))

  expect(
    screen.getByRole('heading', { name: 'Software Engineer, Media & Entertainment' }),
  ).toBeDefined()
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ company: 'Acme', url: JOB_URL }))
})

test('marks a saved job as applied', async () => {
  stubTab(JOB_URL)
  const onStatusChange = vi.fn()

  render(<JobPanel savedJobs={[savedJob]} onSave={vi.fn()} onStatusChange={onStatusChange} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Mark as applied' }))

  expect(screen.getByLabelText('Status')).toHaveProperty('value', 'saved')
  expect(screen.queryByRole('button', { name: 'Saved job' })).toBeNull()
  expect(onStatusChange).toHaveBeenCalledWith(JOB_URL, 'applied')
})

test('hides the applied button once the job has moved on', async () => {
  stubTab(JOB_URL)

  render(
    <JobPanel
      savedJobs={[{ ...savedJob, status: 'interview' }]}
      onSave={vi.fn()}
      onStatusChange={vi.fn()}
    />,
  )
  expect(await screen.findByLabelText('Status')).toHaveProperty('value', 'interview')
  expect(screen.queryByRole('button', { name: 'Mark as applied' })).toBeNull()
})

test('does not read pages that are not Greenhouse jobs', async () => {
  const executeScript = stubTab('https://example.com/careers')

  render(<JobPanel savedJobs={[]} onSave={vi.fn()} onStatusChange={vi.fn()} />)

  expect(
    await screen.findByText('Open a Greenhouse or Lever job posting to save it.'),
  ).toBeDefined()
  expect(executeScript).not.toHaveBeenCalled()
})
