import { textOf } from './text'
import type { JobPosting } from './types'

const LEVER_HOST = /^jobs(\.eu)?\.lever\.co$/
const JOB_PATH = /^(\/[^/]+\/[0-9a-f-]{36})(\/apply)?\/?$/
const DESCRIPTION =
  '[data-qa="job-description"], [data-qa="posting-requirements"], [data-qa="closing-description"]'

export function isLeverJobUrl(url: string): boolean {
  const parsed = URL.parse(url)
  return parsed !== null && LEVER_HOST.test(parsed.hostname) && JOB_PATH.test(parsed.pathname)
}

export function readLeverJob(doc: Document, url: string): JobPosting | null {
  if (!isLeverJobUrl(url)) {
    return null
  }
  const title = textOf(doc.querySelector('.posting-headline h2, .posting-header h2'))
  if (!title) {
    return null
  }

  const { origin, pathname } = new URL(url)
  return {
    title,
    company: readCompany(doc, title),
    location: textOf(doc.querySelector('.posting-categories .location')),
    description: Array.from(doc.querySelectorAll(DESCRIPTION), textOf).join(' '),
    url: origin + pathname.replace(JOB_PATH, '$1'),
  }
}

function readCompany(doc: Document, title: string): string {
  const suffix = ` - ${title}`
  if (doc.title.endsWith(suffix)) {
    return doc.title.slice(0, -suffix.length).trim()
  }
  const logoAlt = doc.querySelector('.main-header-logo img')?.getAttribute('alt') ?? ''
  return logoAlt.replace(/ logo$/i, '')
}
