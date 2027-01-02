import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import Autofill from './Autofill'
import { fakeStorage } from './testing/fakeStorage'

const profile = { firstName: 'Ada', email: 'ada@example.com', skills: ['Python'] }

function setup(executeScript: () => Promise<unknown>) {
  const spy = vi.fn(executeScript)
  vi.stubGlobal('chrome', {
    storage: { sync: fakeStorage({ profile }).local, local: fakeStorage().local },
    website: '',
    tabs: { query: async () => [{ id: 7 }] },
    scripting: { executeScript: spy },
  })
  render(<Autofill />)
  fireEvent.click(screen.getByRole('button', { name: 'Autofill application' }))
  return spy
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('fills the form with profile contact details', async () => {
  const executeScript = setup(async () => [{ result: ['firstName', 'email'] }])

  expect(await screen.findByRole('status')).toHaveProperty(
    'textContent',
    'Filled 2 fields. Review before submitting.',
  )
  expect(executeScript).toHaveBeenCalledWith(
    expect.objectContaining({
      target: { tabId: 7 },
      args: [
        {
          firstName: 'Ada',
          lastName: '',
          email: 'ada@example.com',
          phone: '',
          linkedin: '',
          github: '',
          website: '',
        },
        null,
      ],
    }),
  )
})

test('says when there was nothing to fill', async () => {
  setup(async () => [{ result: [] }])

  expect(await screen.findByText('No empty fields to fill.')).toBeDefined()
})

test('says when the page could not be filled', async () => {
  setup(async () => {
    throw new Error('Cannot access contents of the page')
  })

  expect(await screen.findByText("Couldn't fill this page.")).toBeDefined()
})
