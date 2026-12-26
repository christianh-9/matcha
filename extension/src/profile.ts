export type Profile = {
  name: string
  email: string
  linkedin: string
  github: string
  website: string
  skills: string[]
}

export const emptyProfile: Profile = {
  name: '',
  email: '',
  linkedin: '',
  github: '',
  website: '',
  skills: [],
}

export async function loadProfile(): Promise<Profile> {
  const { profile } = await chrome.storage.local.get<{ profile?: Profile }>('profile')
  return { ...emptyProfile, ...profile }
}

export async function saveProfile(profile: Profile): Promise<void> {
  await chrome.storage.local.set({ profile })
}

export function parseSkills(input: string): string[] {
  const seen = new Set<string>()
  const skills: string[] = []
  for (const part of input.split(',')) {
    const skill = part.trim()
    const key = skill.toLowerCase()
    if (skill && !seen.has(key)) {
      seen.add(key)
      skills.push(skill)
    }
  }
  return skills
}

export function addSkills(skills: string[], input: string): string[] {
  return parseSkills([...skills, input].join(','))
}
