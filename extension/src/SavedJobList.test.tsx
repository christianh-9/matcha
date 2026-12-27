import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import SavedJobList from './SavedJobList'

afterEach(cleanup)

test('links each saved job to its posting', () => {
  const url = 'https://job-boards.greenhouse.io/acme/jobs/1'
  const job = { title: 'Software Engineer', company: 'Acme', location: '', description: '', url }

  render(
    <SavedJobList
      jobs={[
        {
          ...job,
          savedAt: '2026-12-24T10:00:00.000Z',
          status: 'saved',
          statusUpdatedAt: '2026-12-24T10:00:00.000Z',
        },
      ]}
    />,
  )

  expect(screen.getByRole('heading', { name: 'Saved jobs (1)' })).toBeDefined()
  expect(screen.getByRole('link', { name: 'Software Engineer' }).getAttribute('href')).toBe(url)
})

test('shows nothing when no jobs are saved', () => {
  const { container } = render(<SavedJobList jobs={[]} />)

  expect(container.innerHTML).toBe('')
})
