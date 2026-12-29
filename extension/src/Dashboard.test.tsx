import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import Dashboard from './Dashboard'
import type { SavedJob } from './savedJobs'
import { fakeStorage } from './testing/fakeStorage'

function job(title: string, savedAt: string, status: SavedJob['status'] = 'saved'): SavedJob {
  return {
    title,
    company: 'Acme',
    location: 'Remote',
    description: '',
    url: `https://job-boards.greenhouse.io/acme/jobs/${title}`,
    savedAt,
    status,
    statusUpdatedAt: savedAt,
  }
}

let storage: ReturnType<typeof fakeStorage>

beforeEach(() => {
  storage = fakeStorage({
    jobs: [
      job('Backend', '2026-12-01T10:00:00.000Z', 'applied'),
      job('Frontend', '2026-12-03T10:00:00.000Z'),
    ],
  })
  vi.stubGlobal('chrome', { storage: { local: storage.local } })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function titles() {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getByRole('link').textContent)
}

test('lists saved jobs newest first and can flip the order', async () => {
  render(<Dashboard />)
  await screen.findByRole('link', { name: 'Backend' })
  expect(titles()).toEqual(['Frontend', 'Backend'])

  fireEvent.click(screen.getByRole('button', { name: 'Newest first' }))
  expect(titles()).toEqual(['Backend', 'Frontend'])
})

test('filters by status and shows counts', async () => {
  render(<Dashboard />)

  await screen.findByRole('link', { name: 'Backend' })

  fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'applied' } })
  expect(screen.getByRole('option', { name: 'Applied (1)' })).toBeDefined()
  expect(titles()).toEqual(['Backend'])
})

test('changes status and removes jobs in storage', async () => {
  render(<Dashboard />)

  fireEvent.change(await screen.findByLabelText('Status for Frontend'), {
    target: { value: 'interview' },
  })
  await screen.findByRole('option', { name: 'Interview (1)' })
  fireEvent.click(screen.getByRole('button', { name: 'Remove Backend' }))

  await screen.findByRole('option', { name: 'All (1)' })
  expect(screen.queryByRole('link', { name: 'Backend' })).toBeNull()
  expect(storage.stored.jobs).toEqual([expect.objectContaining({ status: 'interview' })])
})

test('updates when jobs change in another tab', async () => {
  render(<Dashboard />)

  await screen.findByRole('link', { name: 'Backend' })
  await storage.local.set({ jobs: [job('Data', '2026-12-05T10:00:00.000Z')] })

  expect(await screen.findByRole('link', { name: 'Data' })).toBeDefined()
  expect(screen.queryByRole('link', { name: 'Backend' })).toBeNull()
})
