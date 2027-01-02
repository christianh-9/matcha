import { textOf } from './text'
import type { JobPosting } from './types'

const JOB_URLS = [
  /^(https:\/\/jobs\.ashbyhq\.com\/[^/]+\/([0-9a-f-]{36}))(\/application)?\/?$/,
  /^(https:\/\/apply\.workable\.com\/[^/]+\/j\/([0-9A-F]+))(\/apply)?\/?$/,
  /^(https:\/\/[^/.]+\.wd\d+\.myworkdayjobs\.com\/.+\/job\/.+_([^_/]+?)(?:-\d{1,2})?)(\/apply)?\/?$/,
]

type Data = Record<string, unknown>

export function isStructuredJobUrl(url: string): boolean {
  return parseJobUrl(url) !== null
}

export function readStructuredJob(doc: Document, url: string): JobPosting | null {
  const job = parseJobUrl(url)
  const data = job && findJobData(doc, job.id)
  if (!data) {
    return null
  }
  return {
    title: text(data.title),
    company: text(record(data.hiringOrganization).name) || workdayCompany(job.url),
    location: readLocation(data),
    description: [data.description, data.qualifications].map(htmlToText).join(' ').trim(),
    url: job.url,
  }
}

function parseJobUrl(url: string): { url: string; id: string } | null {
  const [address] = url.split(/[?#]/)
  const match = JOB_URLS.map((pattern) => address.match(pattern)).find(Boolean)
  return match ? { url: match[1], id: match[2] } : null
}
function workdayCompany(url: string): string {
  return url.match(/^https:\/\/([^.]+)\.wd\d/)?.[1] ?? ''
}
function findJobData(doc: Document, id: string): Data | null {
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    const data = parseJson(script.textContent ?? '')
    if (
      data['@type'] === 'JobPosting' &&
      record(data.identifier).value === id &&
      text(data.title)
    ) {
      return data
    }
  }
  return null
}

function parseJson(json: string): Data {
  try {
    return record(JSON.parse(json))
  } catch {
    return {}
  }
}

function readLocation(data: Data): string {
  const place = Array.isArray(data.jobLocation) ? data.jobLocation[0] : data.jobLocation
  const address = record(record(place).address)
  const parts = [address.addressLocality, address.addressRegion, address.addressCountry]
  const location = parts.map(text).filter(Boolean).join(', ')
  return location || (data.jobLocationType === 'TELECOMMUTE' ? 'Remote' : '')
}

function htmlToText(html: unknown): string {
  return textOf(new DOMParser().parseFromString(text(html), 'text/html').body)
}
function record(value: unknown): Data {
  return typeof value === 'object' && value !== null ? (value as Data) : {}
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}
