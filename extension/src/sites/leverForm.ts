import type { AutofillValues } from './greenhouseForm'

// Runs inside the job page, so it must not use imports or outer variables.
export function fillLeverForm(values: AutofillValues): string[] {
  const fields: [string, string][] = [
    ['name', `${values.firstName} ${values.lastName}`.trim()],
    ['email', values.email],
    ['phone', values.phone],
    ['urls[LinkedIn]', values.linkedin],
    ['urls[GitHub]', values.github],
    ['urls[Portfolio]', values.website],
    ['urls[Website]', values.website],
  ]
  const form = document.getElementById('application-form')

  const filled: string[] = []

  for (const [name, value] of fields) {
    const input = form?.querySelector(`input[name="${name}"]`)
    if (!(input instanceof HTMLInputElement) || input.value || !value) {
      continue
    }
    input.value = value

    input.dispatchEvent(new Event('change', { bubbles: true }))
    filled.push(name)
  }
  return filled
}
