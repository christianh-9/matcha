import { useState } from 'react'
import { addSkills } from './profile'

type Props = {
  skills: string[]
  onChange: (skills: string[]) => void
}

export default function SkillInput({ skills, onChange }: Props) {
  const [text, setText] = useState('')

  function add(input: string) {
    onChange(addSkills(skills, input))
    setText('')
  }

  return (
    <div className="skill-input">
      <ul className="chips" aria-label="Skills">
        {skills.map((skill) => (
          <li key={skill} className="chip">
            {skill}
            <button
              type="button"
              aria-label={`Remove ${skill}`}
              onClick={() => onChange(skills.filter((other) => other !== skill))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <input
        aria-label="Add a skill"
        placeholder="Type a skill and press Enter"
        value={text}
        onChange={(event) => {
          const value = event.target.value
          if (value.includes(',')) {
            add(value)
          } else {
            setText(value)
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            add(text)
          } else if (event.key === 'Backspace' && text === '') {
            onChange(skills.slice(0, -1))
          }
        }}
      />
    </div>
  )
}
