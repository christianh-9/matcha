import { API_URL } from './match'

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
