import { type ChangeEvent, useState, useEffect } from 'react'

import { addSkills } from './profile'
import {
  fetchResumeSkills,
  loadResume,
  removeResume,
  saveResume,
  type StoredResume,
} from './resume'

type Props = {
  skills: string[]
  onChange: (skills: string[]) => void
}

export default function ResumeImport({ skills, onChange }: Props) {
  const [resume, setResume] = useState<StoredResume | null>(null)
  const [message, setMessage] = useState('')
  useEffect(() => {
    loadResume().then(setResume)
  }, [])

  async function importResume(file: File) {
    setMessage('Reading resume…')
    try {
      setResume(await saveResume(file))
    } catch {
      setMessage("Couldn't save that resume. It must be under 3 MB.")
      return
    }

    try {
      const merged = addSkills(skills, (await fetchResumeSkills(file)).join(','))
      const added = merged.length - skills.length
      onChange(merged)
      setMessage(`Added ${added} ${added === 1 ? 'skill' : 'skills'} from your resume.`)
    } catch {
      setMessage("Resume saved, but its skills couldn't be read. Is the backend running?")
    }
  }
  async function deleteResume() {
    await removeResume()
    setResume(null)
    setMessage('')
  }

  function pickFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) {
      void importResume(file)
    }
  }

  return (
    <div className="resume-import">
      {resume && (
        <p>
          {resume.name}{' '}
          <button type="button" onClick={() => void deleteResume()}>
            Remove resume
          </button>
        </p>
      )}
      <label>
        Import from resume (PDF)
        <input type="file" accept="application/pdf" onChange={pickFile} />
      </label>
      <p className="muted">{message}</p>
    </div>
  )
}
