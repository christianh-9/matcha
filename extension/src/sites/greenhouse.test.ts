import { describe, expect, test } from 'vitest'

import { isGreenhouseJobUrl } from './greenhouse'

const JOB_URL = 'https://job-boards.greenhouse.io/acme/jobs/12345'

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
