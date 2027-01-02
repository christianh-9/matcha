import { expect, test } from 'vitest'

import { isStructuredJobUrl, readStructuredJob } from './structuredData'

const ID = 'a6f959cb-1076-40d5-bfd1-7293cc77826b'
const ASHBY_URL = `https://jobs.ashbyhq.com/acme/${ID}`
const WORKABLE_URL = 'https://apply.workable.com/acme/j/81B46579FE'

const data = {
  '@type': 'JobPosting',
  title: 'Backend Engineer',
  identifier: { value: ID },
  hiringOrganization: { name: 'Acme' },
  jobLocation: { address: { addressLocality: 'Austin', addressRegion: 'TX' } },
  description: '<p>Build APIs.</p><ul><li>Python</li><li>Go</li></ul>',
}

function page(json: string): Document {
  const html = `<script type="application/ld+json">${json}</script>`
  return new DOMParser().parseFromString(html, 'text/html')
}

test('recognizes only job pages on supported sites', () => {
  expect(isStructuredJobUrl(`${ASHBY_URL}/application?utm_source=x`)).toBe(true)
  expect(isStructuredJobUrl(`${WORKABLE_URL}/apply/`)).toBe(true)
  expect(isStructuredJobUrl('https://jobs.ashbyhq.com/acme')).toBe(false)
  expect(isStructuredJobUrl(`https://jobs.ashbyhq.com.evil.com/acme/${ID}`)).toBe(false)
})

test('reads an Ashby job', () => {
  expect(readStructuredJob(page(JSON.stringify(data)), `${ASHBY_URL}/application`)).toEqual({
    title: 'Backend Engineer',
    company: 'Acme',
    location: 'Austin, TX',
    description: 'Build APIs. Python Go',
    url: ASHBY_URL,
  })
})

test('reads a remote Workable job with separate qualifications', () => {
  const remote = {
    ...data,
    identifier: { value: '81B46579FE' },
    jobLocation: undefined,
    jobLocationType: 'TELECOMMUTE',
    qualifications: '<p>Kubernetes</p>',
  }

  const job = readStructuredJob(page(JSON.stringify(remote)), `${WORKABLE_URL}/`)

  expect(job?.location).toBe('Remote')
  expect(job?.description).toBe('Build APIs. Python Go Kubernetes')
})

test('ignores data for another job and broken data', () => {
  const other = { ...data, identifier: { value: 'another-job' } }

  expect(readStructuredJob(page(JSON.stringify(other)), ASHBY_URL)).toBeNull()
  expect(readStructuredJob(page('{broken'), ASHBY_URL)).toBeNull()
})

test('reads a reposted Workday job without a company name', () => {
  const url =
    'https://acme.wd5.myworkdayjobs.com/en-US/Careers/job/Austin/Backend-Engineer_JR-0109305-1'
  const workday = { ...data, identifier: { value: 'JR-0109305' }, hiringOrganization: {} }

  const job = readStructuredJob(page(JSON.stringify(workday)), url)

  expect(job?.company).toBe('acme')
  expect(job?.url).toBe(url)
})
