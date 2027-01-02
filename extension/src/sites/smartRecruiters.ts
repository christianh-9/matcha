import { textOf } from './text'
import type { JobPosting } from './types'

const JOB_URL = /^(https:\/\/jobs\.smartrecruiters\.com\/[^/?#]+\/\d+)(-[^/?#]*)?\/?([?#].*)?$/
export function isSmartRecruitersJobUrl(url: string): boolean {
  return JOB_URL.test(url)
}

export function readSmartRecruitersJob(doc: Document, url: string): JobPosting | null {
  const jobUrl = url.match(JOB_URL)?.[1]
  const title = textOf(doc.querySelector('h1[itemprop="title"]'))
  if (!jobUrl || !title) {
    return null
  }

  function meta(name: string): string {
    return doc.querySelector(`meta[itemprop=${name}]`)?.getAttribute('content')?.trim() ?? ''
  }
  return {
    title,
    company: meta('name'),
    location: ['addressLocality', 'addressRegion', 'addressCountry']
      .map(meta)
      .filter(Boolean)
      .join(', '),
    description: textOf(doc.querySelector('[itemprop="description"]')),
    url: jobUrl,
  }
}
