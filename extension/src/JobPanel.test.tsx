import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import JobPanel from './JobPanel'
import fixture from './sites/fixtures/greenhouse-job.html?raw'

const JOB_URL = 'https://job-boards.greenhouse.io/acme/jobs/12345'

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

  render(<JobPanel savedJobs={[]} onSave={onSave} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Save job' }))

  expect(
    screen.getByRole('heading', { name: 'Software Engineer, Media & Entertainment' }),
  ).toBeDefined()
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ company: 'Acme', url: JOB_URL }))
})

test('shows when the job is already saved', async () => {
  stubTab(JOB_URL)
  const saved = { title: '', company: '', location: '', description: '', url: JOB_URL }

  render(
    <JobPanel
      savedJobs={[
        {
          ...saved,
          status: 'saved',
          savedAt: '2026-12-24T10:00:00.000Z',
          statusUpdatedAt: '2026-12-24T10:00:00.000Z',
        },
      ]}
      onSave={vi.fn()}
    />,
  )

  expect((await screen.findByRole('status')).textContent).toMatch(/^Saved on /)
  expect(screen.queryByRole('button', { name: 'Save job' })).toBeNull()
})

test('does not read pages that are not Greenhouse jobs', async () => {
  const executeScript = stubTab('https://example.com/careers')

  render(<JobPanel savedJobs={[]} onSave={vi.fn()} />)

  expect(await screen.findByText('Open a Greenhouse job posting to save it.')).toBeDefined()
  expect(executeScript).not.toHaveBeenCalled()
})
