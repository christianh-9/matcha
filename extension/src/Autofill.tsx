import { useState } from 'react'
import { loadResume } from './resume'

import { loadProfile } from './profile'
import { fillGreenhouseForm } from './sites/greenhouseForm'

async function autofill(): Promise<number> {
  const { firstName, lastName, email, phone, linkedin, github, website } = await loadProfile()
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab?.id === undefined) {
    throw new Error('No active tab')
  }
  const [injection] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: fillGreenhouseForm,
    args: [{ firstName, lastName, email, phone, linkedin, github, website }, await loadResume()],
  })
  return injection?.result?.length ?? 0
}

export default function Autofill() {
  const [message, setMessage] = useState('')

  function handleClick() {
    autofill().then(
      (count) =>
        setMessage(
          count === 0
            ? 'No empty fields to fill.'
            : `Filled ${count} ${count === 1 ? 'field' : 'fields'}. Review before submitting.`,
        ),
      () => setMessage("Couldn't fill this page."),
    )
  }

  return (
    <div className="autofill">
      <button type="button" onClick={handleClick}>
        Autofill application
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  )
}
