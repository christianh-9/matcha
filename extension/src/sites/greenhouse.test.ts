import { describe, expect, test } from 'vitest'

import fixture from './fixtures/greenhouse-job.html?raw'
import { isGreenhouseJobUrl, readGreenhouseJob } from './greenhouse'

const JOB_URL = 'https://job-boards.greenhouse.io/acme/jobs/12345'

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html')
}

describe('isGreenhouseJobUrl', () => {
  test.each([
    JOB_URL,
    'https://boards.greenhouse.io/acme/jobs/12345?gh_jid=12345',
    'https://job-boards.eu.greenhouse.io/acme/jobs/12345',
  ])('accepts %s', (url) => {
    expect(isGreenhouseJobUrl(url)).toBe(true)
  })

  test.each([
    'https://job-boards.greenhouse.io/acme',
    'https://careers.acme.com/positions/12345?gh_jid=12345',
    'https://greenhouse.io.evil.com/acme/jobs/12345',
    'not a url',
  ])('rejects %s', (url) => {
    expect(isGreenhouseJobUrl(url)).toBe(false)
  })
})

describe('readGreenhouseJob', () => {
  test('reads the job details', () => {
    expect(readGreenhouseJob(parse(fixture), `${JOB_URL}?gh_src=ahc`)).toEqual({
      title: 'Software Engineer, Media & Entertainment',
      company: 'Acme',
      location: 'New York, NY',
      description: 'We build tools for creators . You will work with: Python React',
      url: JOB_URL,
    })
  })

  test('falls backs to the logo for the company name', () => {
    const doc = parse(fixture)
    doc.title = 'Software Engineer'

    expect(readGreenhouseJob(doc, JOB_URL)?.company).toBe('Acme')
  })

  test('returns null when the page has no job title', () => {
    expect(readGreenhouseJob(parse('<html><body></body></html>'), JOB_URL)).toBeNull()
  })

  test('returns null for other sites', () => {
    expect(readGreenhouseJob(parse(fixture), 'https://example.com/jobs/1')).toBeNull()
  })
})
