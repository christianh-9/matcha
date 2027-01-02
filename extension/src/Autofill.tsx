import { useState } from 'react'
import { loadResume } from './resume'

import { loadProfile } from './profile'
import { fillGreenhouseForm } from './sites/greenhouseForm'

import { isLeverJobUrl } from './sites/lever'
import { fillLeverForm } from './sites/leverForm'

async function autofill(url: string): Promise<number> {
  const { firstName, lastName, email, phone, linkedin, github, website } = await loadProfile()
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab?.id === undefined) {
    throw new Error('No active tab')
  }
  const values = { firstName, lastName, email, phone, linkedin, github, website }
  const target = { tabId: tab.id }
  const [injection] = isLeverJobUrl(url)
    ? await chrome.scripting.executeScript({ target, func: fillLeverForm, args: [values] })
    : await chrome.scripting.executeScript({
        target,
        func: fillGreenhouseForm,
        args: [values, await loadResume()],
      })
  return injection?.result?.length ?? 0
}

export default function Autofill({ url }: { url: string }) {
  const [message, setMessage] = useState('')

  function handleClick() {
    autofill(url).then(
      (count) =>
        setMessage(
          count === 0
            ? 'Nothing to fill. Is the application form open?'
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
