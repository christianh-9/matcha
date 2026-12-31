export type Match = {
  score: number | null
  matched: string[]
  missing: string[]
}

export const API_URL = 'http://localhost:8000'

export async function fetchMatch(description: string, profileSkills: string[]): Promise<Match> {
  const response = await fetch(`${API_URL}/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description, profile_skills: profileSkills }),
  })
  if (!response.ok) {
    throw new Error(`Match request failed: ${response.status}`)
  }
  return response.json()
}
