import { beforeEach, expect, test } from 'vitest'

import { type AutofillValues, fillGreenhouseForm } from './greenhouseForm'

const values: AutofillValues = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  phone: '555-0100',
  linkedin: 'https://linkedin.com/in/ada',
  github: '',
  website: 'https://ada.dev',
}

beforeEach(() => {
  document.body.innerHTML = `
    <form id="application-form">
      <label for="first_name">First Name*</label><input id="first_name" />
      <label for="last_name">Last Name*</label><input id="last_name" value="Byron" />
      <label for="email">Email*</label><input id="email" />
      <label for="phone">Phone*</label><input id="phone" />
      <label for="question_1">LinkedIn Profile</label><input id="question_1" />
      <label for="question_2">GitHub</label><input id="question_2" />
      <label for="question_3">Website</label><input id="question_3" />
      <label for="question_4">Why do you want to work here?*</label><textarea id="question_4"></textarea>
      <label for="gender">Gender</label><input id="gender" />
      <button type="submit">Submit application</button>
      </form>`
})

function valueOf(id: string) {
  return (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement).value
}

test('fills contact fields and links found by their labels', () => {
  const filled = fillGreenhouseForm(values)

  expect(filled).toEqual(['firstName', 'email', 'phone', 'linkedin', 'website'])
  expect(valueOf('first_name')).toBe('Ada')
  expect(valueOf('question_1')).toBe('https://linkedin.com/in/ada')
  expect(valueOf('question_3')).toBe('https://ada.dev')
})

test('keeps what is already typed and skips blank profile values', () => {
  fillGreenhouseForm(values)

  expect(valueOf('last_name')).toBe('Byron')
  expect(valueOf('question_2')).toBe('')
})

test('leaves other questions alone and never submits', () => {
  let submitted = false
  document.getElementById('application-form')!.addEventListener('submit', () => {
    submitted = true
  })

  fillGreenhouseForm(values)
  expect(valueOf('question_4')).toBe('')
  expect(valueOf('gender')).toBe('')
  expect(submitted).toBe(false)
})

test('tells the page each field changed', () => {
  const changed: string[] = []
  document.body.addEventListener('input', (event) => {
    changed.push((event.target as HTMLInputElement).id)
  })

  fillGreenhouseForm(values)

  expect(changed).toEqual(['first_name', 'email', 'phone', 'question_1', 'question_3'])
})

test('does nothing on a page without an application form', () => {
  document.body.innerHTML = '<input id="first_name" />'

  expect(fillGreenhouseForm(values)).toEqual([])
  expect(valueOf('first_name')).toBe('')
})
