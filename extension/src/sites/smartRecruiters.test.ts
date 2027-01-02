import { expect, test } from 'vitest'

import { isSmartRecruitersJobUrl, readSmartRecruitersJob } from './smartRecruiters'

const URL = 'https://jobs.smartrecruiters.com/Acme/744000169531709'

const page = new DOMParser().parseFromString(
  `<h1 itemprop="title">Backend Engineer</h1>
  <meta itemprop="addressCountry" content="Germany">
  <meta itemprop="addressLocality" content="Berlin">
  <meta itemprop="addressRegion">
  <meta itemprop="name" content="Acme">
  <div itemprop="description"><p>Build APIs.</p><ul><li>Python</li><li>Go</li></ul></div>`,
  'text/html',
)

test('recognizes only SmartRecruiters job pages', () => {
  expect(isSmartRecruitersJobUrl(`${URL}-backend-engineer?trid=1`)).toBe(true)
  expect(isSmartRecruitersJobUrl('https://jobs.smartrecruiters.com/Acme')).toBe(false)
  expect(isSmartRecruitersJobUrl('https://jobs.smartrecruiters.com.evil.com/Acme/1')).toBe(false)
})

test('reads a job and drops the title from its URL', () => {
  expect(readSmartRecruitersJob(page, `${URL}-backend-engineer?trid=1`)).toEqual({
    title: 'Backend Engineer',
    company: 'Acme',
    location: 'Berlin, Germany',
    description: 'Build APIs. Python Go',
    url: URL,
  })
})

test('returns nothing when the page has no job', () => {
  expect(readSmartRecruitersJob(document, URL)).toBeNull()
})
