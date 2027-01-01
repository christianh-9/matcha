import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { emptyProfile } from './profile'
import ProfileForm from './ProfileForm'
import { fakeStorage } from './testing/fakeStorage'

function stubStorage(stored: Record<string, unknown> = {}) {
  const storage = fakeStorage(stored)
  vi.stubGlobal('chrome', { storage: { sync: storage.local, local: fakeStorage().local } })
  return storage.stored
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('saves the profile', async () => {
  const stored = stubStorage()
  render(<ProfileForm />)

  fireEvent.change(await screen.findByLabelText('First name'), { target: { value: 'Ada' } })
  fireEvent.change(screen.getByLabelText('Authorized to work in the US?'), {
    target: { value: 'yes' },
  })
  fireEvent.change(screen.getByLabelText('Add a skill'), { target: { value: 'Python, SQL' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  await screen.findByRole('status')
  expect(stored.profile).toEqual({
    ...emptyProfile,
    firstName: 'Ada',
    authorizedToWork: 'yes',
    skills: ['Python', 'SQL'],
  })
})

test('loads a profile saved in the old format', async () => {
  stubStorage({ profile: { name: 'Ada Lovelace', email: 'ada@example.com', skills: ['Python'] } })

  render(<ProfileForm />)

  expect(await screen.findByLabelText('First name')).toHaveProperty('value', 'Ada')
  expect(screen.getByLabelText('Last name')).toHaveProperty('value', 'Lovelace')
  expect(screen.getByLabelText('Email')).toHaveProperty('value', 'ada@example.com')
  expect(screen.getByRole('button', { name: 'Remove Python' })).toBeDefined()
})
