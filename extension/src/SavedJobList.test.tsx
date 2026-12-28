import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import SavedJobList from './SavedJobList'
import type { SavedJob } from './savedJobs'

const url = 'https://job-boards.greenhouse.io/acme/jobs/1'

const job: SavedJob = {
  title: 'Software Engineer',
  company: 'Acme',
  location: '',
  description: '',
  url,
  savedAt: '2026-12-24T10:00:00.000Z',
  status: 'applied',
  statusUpdatedAt: '2026-12-24T10:00:00.000Z',
}

afterEach(cleanup)

test('links each saved job to its posting and shows its status', () => {
  render(<SavedJobList jobs={[job]} onStatusChange={vi.fn()} onRemove={vi.fn()} />)

  expect(screen.getByRole('link', { name: 'Software Engineer' }).getAttribute('href')).toBe(url)
  expect(screen.getByLabelText('Status for Software Engineer')).toHaveProperty('value', 'applied')
})

test('changes the status of a job', () => {
  const onStatusChange = vi.fn()
  render(<SavedJobList jobs={[job]} onStatusChange={onStatusChange} onRemove={vi.fn()} />)

  fireEvent.change(screen.getByLabelText('Status for Software Engineer'), {
    target: { value: 'interview' },
  })

  expect(onStatusChange).toHaveBeenCalledWith(url, 'interview')
})

test('removes a job', () => {
  const onRemove = vi.fn()
  render(<SavedJobList jobs={[job]} onStatusChange={vi.fn()} onRemove={onRemove} />)

  fireEvent.click(screen.getByRole('button', { name: 'Remove Software Engineer' }))

  expect(onRemove).toHaveBeenCalledWith(url)
})
