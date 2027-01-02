import { isGreenhouseJobUrl, readGreenhouseJob } from './greenhouse'
import { isLeverJobUrl, readLeverJob } from './lever'
import type { JobPosting } from './types'
import { isStructuredJobUrl, readStructuredJob } from './structuredData'
import { isSmartRecruitersJobUrl, readSmartRecruitersJob } from './smartRecruiters'

const SITES = [
  { matches: isGreenhouseJobUrl, read: readGreenhouseJob },
  { matches: isLeverJobUrl, read: readLeverJob },
  { matches: isStructuredJobUrl, read: readStructuredJob },
  { matches: isSmartRecruitersJobUrl, read: readSmartRecruitersJob },
]

export function isSupportedJobUrl(url: string): boolean {
  return SITES.some((site) => site.matches(url))
}

export function readJob(doc: Document, url: string): JobPosting | null {
  return SITES.find((site) => site.matches(url))?.read(doc, url) ?? null
}
