import { expect, test } from 'vitest'

import { jobsToCsv } from './csv'
import type { SavedJob } from './savedJobs'

const job: SavedJob = {
  title: 'Software Engineer',
  company: 'Acme',
  location: 'New York, NY',
  description: 'Long text that is left out',
  url: 'https://job-boards.greenhouse.io/acme/jobs/1',
  savedAt: '2026-12-01T10:00:00.000Z',
  status: 'applied',
  statusUpdatedAt: '2026-12-02T10:00:00.000Z',
  appliedAt: '2026-12-02T10:00:00.000Z',
}

test('writes a header and one row per job', () => {
  expect(jobsToCsv([job]).split('\r\n')).toEqual([
    '"Title","Company","Location","Status","Saved","Applied","URL"',
    '"Software Engineer","Acme","New York, NY","Applied","2026-12-01","2026-12-02","https://job-boards.greenhouse.io/acme/jobs/1"',
  ])
})

test('escapes quotes and leaves a missing applied date empty', () => {
  const row = jobsToCsv([
    { ...job, title: 'Engineer, "Platform"', status: 'saved', appliedAt: undefined },
  ]).split('\r\n')[1]

  expect(row).toContain('"Engineer, ""Platform"""')
  expect(row).toContain('"Saved","2026-12-01","",')
})

test('stops spreadsheet apps from running text as a formula', () => {
  const row = jobsToCsv([{ ...job, title: '=HYPERLINK("http://evil")', company: '@Acme' }]).split(
    '\r\n',
  )[1]

  expect(row.startsWith(`"'=HYPERLINK(""http://evil"")","'@Acme"`)).toBe(true)
})
