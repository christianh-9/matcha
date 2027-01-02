import { expect, test, vi } from 'vitest'

import { fillLeverForm } from './leverForm'

const values = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  phone: '',
  linkedin: 'https://linkedin.com/in/ada',
  github: '',
  website: '',
}

test('fills empty fields, marks them as edited, and leaves the rest alone', () => {
  document.body.innerHTML = `<form id="application-form">
    <input type="file" name="resume">
    <input name="name">
    <input name="email" value="typed@example.com">
    <input name="phone">
    <input name="urls[LinkedIn]">
  </form>`
  const changed: string[] = []
  const submit = vi.fn()
  document.addEventListener('change', (event) => {
    changed.push((event.target as HTMLInputElement).name)
  })
  document.addEventListener('submit', submit)

  expect(fillLeverForm(values)).toEqual(['name', 'urls[LinkedIn]'])

  const inputs = [...document.querySelectorAll('input')].map((input) => input.value)
  expect(inputs).toEqual([
    '',
    'Ada Lovelace',
    'typed@example.com',
    '',
    'https://linkedin.com/in/ada',
  ])
  expect(changed).toEqual(['name', 'urls[LinkedIn]'])
  expect(submit).not.toHaveBeenCalled()
})
