import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import App from './App'
import { fakeStorage } from './testing/fakeStorage'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('shows the app name', async () => {
  vi.stubGlobal('chrome', {
    storage: { local: fakeStorage().local },
    tabs: { query: async () => [] },
  })

  render(<App />)

  expect(screen.getByRole('heading', { name: 'matcha' })).toBeDefined()
  await screen.findByText('Open a Greenhouse job posting to save it.')
})
