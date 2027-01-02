import { API_URL } from './match'

const MAX_RESUME_BYTES = 3 * 1024 * 1024

export type StoredResume = { name: string; dataUrl: string }

export async function loadResume(): Promise<StoredResume | null> {
  const { resume } = await chrome.storage.local.get<{ resume?: StoredResume }>('resume')
  return resume ?? null
}

export async function saveResume(file: File): Promise<StoredResume> {
  if (file.size > MAX_RESUME_BYTES) {
    throw new Error('Resume is too large')
  }
  const resume = { name: file.name, dataUrl: await readAsDataUrl(file) }
  await chrome.storage.local.set({ resume })
  return resume
}

export async function removeResume(): Promise<void> {
  await chrome.storage.local.remove('resume')
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export async function fetchResumeSkills(file: File): Promise<string[]> {
  const body = new FormData()
  body.append('file', file)

  const response = await fetch(`${API_URL}/resume/skills`, { method: 'POST', body })
  if (!response.ok) {
    throw new Error(`Resume request failed: ${response.status}`)
  }
  const { skills } = (await response.json()) as { skills: string[] }
  return skills
}
