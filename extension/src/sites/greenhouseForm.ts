import type { Profile } from '../profile'

export type AutofillValues = Pick<
  Profile,
  'firstName' | 'lastName' | 'email' | 'phone' | 'linkedin' | 'github' | 'website'
>
export function fillGreenhouseForm(values: AutofillValues): string[] {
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
  return filled
}
