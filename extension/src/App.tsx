import { useEffect, useState } from 'react'

import JobPanel from './JobPanel'
import ProfileForm from './ProfileForm'
import SavedJobList from './SavedJobList'
import { loadSavedJobs, type SavedJob, saveJob } from './savedJobs'

export default function App() {
  const [jobs, setJobs] = useState<SavedJob[] | null>(null)

  useEffect(() => {
    loadSavedJobs().then(setJobs)
  }, [])

  return (
    <main>
      <h1>matcha</h1>
      {jobs && (
        <>
          <JobPanel savedJobs={jobs} onSave={(job) => void saveJob(job).then(setJobs)} />
          <SavedJobList jobs={jobs} />
        </>
      )}
      <details>
        <summary>Profile</summary>
        <ProfileForm />
      </details>
    </main>
  )
}
