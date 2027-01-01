import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { fakeStorage } from './testing/fakeStorage'

import ResumeImport from './ResumeImport'

const resume = new File(['%PDF'], 'resume.pdf', { type: 'application/pdf' })

function upload(skills: string[], response: Promise<Response>) {
  const fetch = vi.fn<typeof globalThis.fetch>(() => response)
  vi.stubGlobal('fetch', fetch)
  vi.stubGlobal('chrome', { storage: { local: fakeStorage().local } })
  const onChange = vi.fn()
  render(<ResumeImport skills={skills} onChange={onChange} />)
  fireEvent.change(screen.getByLabelText('Import from resume (PDF)'), {
    target: { files: [resume] },
  })
  return { fetch, onChange }
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('adds the skills found in a resume without duplicates', async () => {
  const { fetch, onChange } = upload(
    ['Python'],
    Promise.resolve(new Response(JSON.stringify({ skills: ['Python', 'React', 'SQL'] }))),
  )

  expect(await screen.findByText('Added 2 skills from your resume.')).toBeDefined()
  expect(onChange).toHaveBeenCalledWith(['Python', 'React', 'SQL'])
  expect((fetch.mock.calls[0][1]?.body as FormData).get('file')).toBe(resume)
})

test('says when the resume could not be read', async () => {
  const { onChange } = upload(['Python'], Promise.resolve(new Response('', { status: 422 })))

  expect(
    await screen.findByText(
      "Resume saved, but its skills couldn't be read. Is the backend running?",
    ),
  ).toBeDefined()
  expect(onChange).not.toHaveBeenCalled()
})
