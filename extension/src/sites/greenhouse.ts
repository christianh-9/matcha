import type { JobPosting } from './types'

const GREENHOUSE_HOST = /^(job-)?boards(\.eu)?\.greenhouse\.io$/
const JOB_PATH = /^\/[^/]+\/jobs\/\d+\/?$/

export function isGreenhouseJobUrl(url: string): boolean {
  const parsed = URL.parse(url)
  return parsed !== null && GREENHOUSE_HOST.test(parsed.hostname) && JOB_PATH.test(parsed.pathname)
}

export function readGreenhouseJob(doc: Document, url: string): JobPosting | null {
  if (!isGreenhouseJobUrl(url)) {
    return null
  }

  const title = textOf(doc.querySelector('.job__title h1'))
  if (!title) {
    return null
  }

  const { origin, pathname } = new URL(url)
  return {
    title,
    company: readCompany(doc),
    location: textOf(doc.querySelector('.job__location')),
    description: textOf(doc.querySelector('.job__description')),
    url: origin + pathname,
  }
}

function readCompany(doc: Document): string {
  const fromTitle = doc.title.match(/.* at (.+)$/)?.[1]
  if (fromTitle) {
    return fromTitle.trim()
  }

  const logoAlt = doc.querySelector('img[alt$=" Logo"]')?.getAttribute('alt') ?? ''
  return logoAlt.replace(/ Logo$/, '')
}

// Joins text nodes with spaces so paragraphs & lists items dont run together.
function textOf(element: Element | null): string {
  if (!element) {
    return ''
  }

  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const parts: string[] = []
  while (walker.nextNode()) {
    parts.push(walker.currentNode.textContent ?? '')
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}
