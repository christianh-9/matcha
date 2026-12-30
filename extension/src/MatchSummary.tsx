import { useEffect, useState } from 'react'

import { fetchMatch, type Match } from './match'
import { loadProfile } from './profile'

type State = Match | 'loading' | 'no-skills' | 'error'

export default function MatchSummary({ description }: { description: string }) {
  const [state, setState] = useState<State>('loading')

  useEffect(() => {
    let ignore = false

    async function check(): Promise<State> {
      const { skills } = await loadProfile()
      return skills.length === 0 ? 'no-skills' : fetchMatch(description, skills)
    }

    check()
      .catch((): State => 'error')
      .then((result) => {
        if (!ignore) {
          setState(result)
        }
      })
    return () => {
      ignore = true
    }
  }, [description])

  if (state === 'loading') {
    return <p className="muted">Checking match…</p>
  }
  if (state === 'no-skills') {
    return <p className="muted">Add skills to your profile to see a match.</p>
  }
  if (state === 'error') {
    return <p className="muted">Match unavailable. Is the backend running?</p>
  }
  if (state.score === null) {
    return <p className="muted">No skills found in this posting.</p>
  }

  return (
    <section className="match">
      <h3>Match {state.score}%</h3>
      <ul className="chips" aria-label="Skills you have">
        {state.matched.map((skill) => (
          <li key={skill} className="chip">
            ✓ {skill}
          </li>
        ))}
      </ul>
      <ul className="chips" aria-label="Skills you're missing">
        {state.missing.map((skill) => (
          <li key={skill} className="chip missing">
            ✗ {skill}
          </li>
        ))}
      </ul>
    </section>
  )
}
