import { isGreenhouseJobUrl, readGreenhouseJob } from './sites/greenhouse'
import type { JobPosting } from './sites/types'

export async function readCurrentJob(): Promise<JobPosting | null> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab?.id === undefined || !tab.url || !isGreenhouseJobUrl(tab.url)) {
    return null
  }

  const [injection] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => document.documentElement.outerHTML,
  })
  if (typeof injection?.result !== 'string') {
    return null
  }
  const doc = new DOMParser().parseFromString(injection.result, 'text/html')
  return readGreenhouseJob(doc, tab.url)
}
