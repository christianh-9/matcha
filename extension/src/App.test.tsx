import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import App from './App'
import { fakeStorage } from './testing/fakeStorage'

beforeEach(() => {
  vi.stubGlobal('chrome', {
    storage: { local: fakeStorage().local, sync: fakeStorage().local },
    tabs: { query: async () => [] },
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
test('opens on the job tab', async () => {
  render(<App />)

  expect(screen.getByRole('heading', { name: 'matcha' })).toBeDefined()
  expect(screen.getByRole('tab', { name: 'Job' }).getAttribute('aria-selected')).toBe('true')
  await screen.findByText('Open a Greenhouse or Lever job posting to save it.')
})

test('switches tabs when one is clicked', async () => {
  render(<App />)

  fireEvent.click(await screen.findByRole('tab', { name: 'Saved (0)' }))

  expect(screen.getByText('No saved jobs yet.')).toBeDefined()
  expect(screen.queryByText('Open a Greenhouse or Lever job posting to save it.')).toBeNull()
})

test('moves between tabs with the arrow keys', async () => {
  render(<App />)
  const jobTab = screen.getByRole('tab', { name: 'Job' })

  fireEvent.keyDown(jobTab, { key: 'ArrowLeft' })

  const profileTab = screen.getByRole('tab', { name: 'Profile' })
  expect(profileTab.getAttribute('aria-selected')).toBe('true')
  expect(document.activeElement).toBe(profileTab)
  await screen.findByLabelText('First name')
})
