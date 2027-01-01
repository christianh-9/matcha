import type { Profile } from '../profile'
import type { StoredResume } from '../resume'

export type AutofillValues = Pick<
  Profile,
  'firstName' | 'lastName' | 'email' | 'phone' | 'linkedin' | 'github' | 'website'
>

// Runs inside the job page, so it must not use imports our outer variables.
export function fillGreenhouseForm(
  values: AutofillValues,
  resume: StoredResume | null = null,
): string[] {
  const byId: [string, keyof AutofillValues][] = [
    ['first_name', 'firstName'],
    ['last_name', 'lastName'],
    ['email', 'email'],
    ['phone', 'phone'],
  ]
  const byLabel: [RegExp, keyof AutofillValues][] = [
    [/linkedin/i, 'linkedin'],
    [/github/i, 'github'],
    [/website|portfolio/i, 'website'],
  ]
  const form = document.getElementById('application-form')
  if (!form) {
    return []
  }
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  const filled: string[] = []

  function fill(input: Element | null, key: keyof AutofillValues) {
    if (!(input instanceof HTMLInputElement) || input.value || !values[key]) {
      return
    }
    setValue?.call(input, values[key])
    input.dispatchEvent(new Event('input', { bubbles: true }))
    filled.push(key)
  }
  for (const [id, key] of byId) {
    fill(form.querySelector(`#${id}`), key)
  }
  for (const label of form.querySelectorAll('label[for]')) {
    const match = byLabel.find(([pattern]) => pattern.test(label.textContent ?? ''))
    if (match) {
      fill(document.getElementById(label.getAttribute('for') ?? ''), match[1])
    }
  }
  const resumeInput = form.querySelector('#resume')
  if (resume && resumeInput instanceof HTMLInputElement && !resumeInput.files?.length) {
    const bytes = Uint8Array.from(atob(resume.dataUrl.split(',')[1]), (char) => char.charCodeAt(0))
    const transfer = new DataTransfer()
    transfer.items.add(new File([bytes], resume.name, { type: 'application/pdf' }))
    resumeInput.files = transfer.files
    resumeInput.dispatchEvent(new Event('change', { bubbles: true }))
    filled.push('resume')
  }
  return filled
}
