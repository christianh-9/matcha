import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, test } from 'vitest'

import SkillInput from './SkillInput'

function Harness({ initial = [] }: { initial?: string[] }) {
  const [skills, setSkills] = useState(initial)
  return <SkillInput skills={skills} onChange={setSkills} />
}

function chips() {
  return screen.queryAllByRole('listitem').map((item) => item.textContent?.replace('×', ''))
}

function input() {
  return screen.getByLabelText('Add a skill')
}

afterEach(cleanup)

test('adds a skill when Enter is pressed', () => {
  render(<Harness />)

  fireEvent.change(input(), { target: { value: 'Python' } })
  fireEvent.keyDown(input(), { key: 'Enter' })

  expect(chips()).toEqual(['Python'])
  expect(input()).toHaveProperty('value', '')
})

test('adds every skill in a pasted list', () => {
  render(<Harness />)

  fireEvent.change(input(), { target: { value: 'Python, React, SQL' } })

  expect(chips()).toEqual(['Python', 'React', 'SQL'])
})

test('ignores a skill that is already added', () => {
  render(<Harness initial={['Python']} />)

  fireEvent.change(input(), { target: { value: 'python,' } })

  expect(chips()).toEqual(['Python'])
})

test('removes a skill with its remove button', () => {
  render(<Harness initial={['Python', 'React']} />)

  fireEvent.click(screen.getByRole('button', { name: 'Remove Python' }))

  expect(chips()).toEqual(['React'])
})

test('removes the last skill with Backspace in an empty input', () => {
  render(<Harness initial={['Python', 'React']} />)

  fireEvent.keyDown(input(), { key: 'Backspace' })

  expect(chips()).toEqual(['Python'])
})
