import { type KeyboardEvent, useEffect, useState } from 'react'

import JobPanel from './JobPanel'
import ProfileForm from './ProfileForm'
import SavedJobList from './SavedJobList'
import {
  type JobStatus,
  loadSavedJobs,
  removeJob,
  type SavedJob,
  saveJob,
  updateJobStatus,
} from './savedJobs'

type Tab = 'job' | 'saved' | 'profile'

const TABS: Tab[] = ['job', 'saved', 'profile']

export default function App() {
  const [jobs, setJobs] = useState<SavedJob[] | null>(null)
  const [tab, setTab] = useState<Tab>('job')

  useEffect(() => {
    loadSavedJobs().then(setJobs)
  }, [])

  const labels: Record<Tab, string> = {
    job: 'Job',
    saved: `Saved (${jobs?.length ?? 0})`,
    profile: 'Profile',
  }

  function changeStatus(url: string, status: JobStatus) {
    void updateJobStatus(url, status).then(setJobs)
  }

  function moveFocus(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) {
      return
    }
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length]
    setTab(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  return (
    <main>
      <h1>matcha</h1>
      <div role="tablist" aria-label="Sections" className="tabs" onKeyDown={moveFocus}>
        {TABS.map((id) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls="panel"
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
          >
            {labels[id]}
          </button>
        ))}
      </div>
      <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'job' && jobs && (
          <JobPanel
            savedJobs={jobs}
            onSave={(job) => void saveJob(job).then(setJobs)}
            onStatusChange={changeStatus}
          />
        )}
        {tab === 'saved' && (
          <a href="dashboard.html" target="_blank">
            Open dashboard
          </a>
        )}
        {tab === 'saved' &&
          jobs &&
          (jobs.length > 0 ? (
            <SavedJobList
              jobs={jobs}
              onStatusChange={changeStatus}
              onRemove={(url) => void removeJob(url).then(setJobs)}
            />
          ) : (
            <p className="muted">No saved jobs yet.</p>
          ))}
        {tab === 'profile' && <ProfileForm />}
      </div>
    </main>
  )
}
