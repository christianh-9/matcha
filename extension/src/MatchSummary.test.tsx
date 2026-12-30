import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import MatchSummary from './MatchSummary'
import { fakeStorage } from './testing/fakeStorage'

function setup(skills: string[], response: Promise<Response>) {
  const fetch = vi.fn<typeof globalThis.fetch>(() => response)
  vi.stubGlobal('fetch', fetch)
  vi.stubGlobal('chrome', { storage: { local: fakeStorage({ profile: { skills } }).local } })
  render(<MatchSummary description="Python and Go services" />)

  return fetch
}

function reply(body: object) {
  return Promise.resolve(new Response(JSON.stringify(body)))
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('shows the score with matched and missing skills', async () => {
  const fetch = setup(['Python'], reply({ score: 50, matched: ['Python'], missing: ['Go'] }))

  expect(await screen.findByRole('heading', { name: 'Match 50%' })).toBeDefined()
  expect(
    within(screen.getByRole('list', { name: 'Skills you have' })).getByText('✓ Python'),
  ).toBeDefined()
  expect(
    within(screen.getByRole('list', { name: "Skills you're missing" })).getByText('✗ Go'),
  ).toBeDefined()
  expect(JSON.parse(fetch.mock.calls[0][1]?.body as string)).toEqual({
    description: 'Python and Go services',
    profile_skills: ['Python'],
  })
})

test('asks for profile skills before matching', async () => {
  const fetch = setup([], reply({}))

  expect(await screen.findByText('Add skills to your profile to see a match.')).toBeDefined()
  expect(fetch).not.toHaveBeenCalled()
})
test('says when the posting lists no skills', async () => {
  setup(['Python'], reply({ score: null, matched: [], missing: [] }))

  expect(await screen.findByText('No skills found in this posting.')).toBeDefined()
})

test('says when the backend is not reachable', async () => {
  setup(['Python'], Promise.reject(new TypeError('Failed to fetch')))

  expect(await screen.findByText('Match unavailable. Is the backend running?')).toBeDefined()
})
