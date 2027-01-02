import { describe, expect, test } from 'vitest'

import fixture from './fixtures/lever-job.html?raw'
import { isLeverJobUrl, readLeverJob } from './lever'

const JOB_URL = 'https://jobs.lever.co/acme/8befaec7-bb9f-4cf3-a48c-46b5e3886bf3'

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html')
}

describe('isLeverJobUrl', () => {
  test.each([
    JOB_URL,
    `${JOB_URL}/apply`,
    `${JOB_URL}?lever-source=LinkedIn`,
    JOB_URL.replace('jobs.', 'jobs.eu.'),
  ])('accepts %s', (url) => {
    expect(isLeverJobUrl(url)).toBe(true)
  })
  test.each([
    'https://jobs.lever.co/acme',
    'https://jobs.lever.co.evil.com/acme/8befaec7-bb9f-4cf3-a48c-46b5e3886bf3',
    'not a url',
  ])('rejects %s', (url) => {
    expect(isLeverJobUrl(url)).toBe(false)
  })
})

describe('readLeverJob', () => {
  test('reads the job details', () => {
    expect(readLeverJob(parse(fixture), `${JOB_URL}?lever-source=LinkedIn`)).toEqual({
      title: 'Backend Engineer',
      company: 'Acme Robotics',
      location: 'Austin, TX',
      description:
        'We build robots for warehouses. Go and PostgreSQL Kubernetes We value diverse teams.',
      url: JOB_URL,
    })
  })

  test('reads an application page under the posting URL', () => {
    const doc = parse('<div class="posting-header"><h2>Backend Engineer</h2></div>')
    expect(readLeverJob(doc, `${JOB_URL}/apply`)).toMatchObject({
      title: 'Backend Engineer',
      description: '',
      url: JOB_URL,
    })
  })

  test('falls back to the logo for the company name', () => {
    const doc = parse(fixture)
    doc.title = 'Careers'
    expect(readLeverJob(doc, JOB_URL)?.company).toBe('Acme Robotics')
  })
  test('returns null when the page has no job title', () => {
    expect(readLeverJob(parse(`<html><body></body></html>`), JOB_URL)).toBeNull()
  })
})
