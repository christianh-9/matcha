import { useEffect, useState}  from 'react'

import { loadProfile, parseSkills, type Profile, saveProfile } from "./profile"

type LinkField = 'name' | 'email' | 'linkedin' | 'github' | 'website'

const fields: { key: LinkField; label: string; type: string }[] = [
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'email', label: 'Email', type: 'email'},
    { key: 'linkedin', label: 'LinkedIn', type: 'url'},
    { key: 'github', label: 'GitHub', type: 'url'},
    { key: 'website', label: 'Website', type: 'url'},
]

export default function ProfileForm() {
    const [profile, setProfile] = useState<Profile | null>(null)
    const [skillsText, setSkillsText] = useState('')
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        loadProfile().then((loaded) => {
            setProfile(loaded)
            setSkillsText(loaded.skills.join(', '))
        })
    }, [])

    if (!profile) {
        return null
    }

    async function save(current: Profile) {
        await saveProfile({ ...current, skills:
    parseSkills(skillsText) })
            setSaved(true)
    }
    return (
        <form
            onSubmit={(event) => {
                event.preventDefault()
                void save(profile)
                }}
        >
            {fields.map(({ key, label, type}) => (
                <label key={key}>
                    {label}
                    <input
                        type={type}
                        value={profile[key]}
                        onChange={(event) => {
                            setProfile({ ...profile, [key]: event.target.value
            })
                        setSaved(false)
                    }}
                 />
        </label>
    ))}
    <label>
        Skills (comma-separated)
        <textarea
            value={skillsText}
            onChange={(event) => {
                setSkillsText(event.target.value)
                setSaved(false)
            }}
            />
            </label>
            <button type="submit">Save</button>
            {saved && <p role="status">Saved</p>}
        </form>
    )
}