import { useEffect, useState } from 'react'

import { loadProfile, type Profile, saveProfile, type YesNo } from './profile'
import SkillInput from './SkillInput'
import ResumeImport from './ResumeImport'

type TextField = Exclude<keyof Profile, 'authorizedToWork' | 'needsSponsorship' | 'skills'>
type Question = 'authorizedToWork' | 'needsSponsorship'

const sections: { legend: string; fields: { key: TextField; label: string; type: string }[] }[] = [
  {
    legend: 'Contact',
    fields: [
      { key: 'firstName', label: 'First name', type: 'text' },
      { key: 'lastName', label: 'Last name', type: 'text' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone', label: 'Phone', type: 'tel' },
      { key: 'location', label: 'Location', type: 'text' },
    ],
  },
  {
    legend: 'Links',
    fields: [
      { key: 'linkedin', label: 'LinkedIn', type: 'url' },
      { key: 'github', label: 'GitHub', type: 'url' },
      { key: 'website', label: 'Website', type: 'url' },
    ],
  },
  {
    legend: 'Education',
    fields: [
      { key: 'school', label: 'School', type: 'text' },
      { key: 'degree', label: 'Degree', type: 'text' },
      { key: 'graduationDate', label: 'Graduation date', type: 'month' },
    ],
  },
]

const questions: { key: Question; label: string }[] = [
  { key: 'authorizedToWork', label: 'Authorized to work in the US?' },
  { key: 'needsSponsorship', label: 'Will you need visa sponsorship?' },
]

export default function ProfileForm() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    loadProfile().then(setProfile)
  }, [])

  if (!profile) {
    return null
  }

  function update(changes: Partial<Profile>) {
    setProfile((current) => current && { ...current, ...changes })
    setSaved(false)
  }

  async function save(current: Profile) {
    await saveProfile(current)
    setSaved(true)
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void save(profile)
      }}
    >
      {sections.map(({ legend, fields }) => (
        <fieldset key={legend}>
          <legend>{legend}</legend>
          {fields.map(({ key, label, type }) => (
            <label key={key}>
              {label}
              <input
                type={type}
                value={profile[key]}
                onChange={(event) => update({ [key]: event.target.value })}
              />
            </label>
          ))}
        </fieldset>
      ))}
      <fieldset>
        <legend>Work authorization</legend>
        {questions.map(({ key, label }) => (
          <label key={key}>
            {label}
            <select
              value={profile[key]}
              onChange={(event) => update({ [key]: event.target.value as YesNo })}
            >
              <option value="">Not set</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Skills</legend>
        <SkillInput skills={profile.skills} onChange={(skills) => update({ skills })} />
        <ResumeImport skills={profile.skills} onChange={(skills) => update({ skills })} />
      </fieldset>
      <button type="submit">Save</button>
      {saved && <p role="status">Saved</p>}
    </form>
  )
}
