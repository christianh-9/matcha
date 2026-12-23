import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import App from './App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('shows the app name', async () => {
  vi.stubGlobal('chrome', { storage: { local: { get: async () => ({}) } } })

  render(<App />)

  expect(screen.getByRole('heading', { name: 'matcha' })).toBeDefined()
  await screen.findByLabelText('Name')
})
