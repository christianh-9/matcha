export type YesNo = '' | 'yes' | 'no'

export type Profile = {
  firstName: string
  lastName: string
  email: string
  phone: string
  location: string
  linkedin: string
  github: string
  website: string
  school: string
  degree: string
  graduationDate: string
  authorizedToWork: YesNo
  needsSponsorship: YesNo
  skills: string[]
}

export const emptyProfile: Profile = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  website: '',
  school: '',
  degree: '',
  graduationDate: '',
  authorizedToWork: '',
  needsSponsorship: '',
  skills: [],
}

type StoredProfile = Partial<Profile> & { name?: string }

export function migrateProfile(stored: StoredProfile = {}): Profile {
  const { name, ...rest } = stored
  const profile = { ...emptyProfile, ...rest }
  if (name && !profile.firstName && !profile.lastName) {
    const [firstName = '', ...others] = name.trim().split(/\s+/)
    profile.firstName = firstName
    profile.lastName = others.join(' ')
  }
  return profile
}

export async function loadProfile(): Promise<Profile> {
  const { profile } = await chrome.storage.local.get<{ profile?: StoredProfile }>('profile')
  return migrateProfile(profile)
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
