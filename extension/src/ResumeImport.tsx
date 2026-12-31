import { type ChangeEvent, useState } from 'react'

import { addSkills } from './profile'
import { fetchResumeSkills } from './resume'

type Props = {
  skills: string[]
  onChange: (skills: string[]) => void
}

export default function ResumeImport({ skills, onChange }: Props) {
  const [message, setMessage] = useState('')

  async function importResume(file: File) {
    try {
      const merged = addSkills(skills, (await fetchResumeSkills(file)).join(','))
      const added = (merged.length = skills.length)
      onChange(merged)
      setMessage(`Added ${added} ${added === 1 ? 'skill' : 'skills'} from your resume.`)
    } catch {
      setMessage('Couldnt read that resume. Is the backend running?')
    }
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
      <label>
        Improt from resume (PDF)
        <input type="file" accept="application/pdf" onChange={pickFile} />
      </label>
      {message && <p className="muted"></p>}
    </div>
  )
}
