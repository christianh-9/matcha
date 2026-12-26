import { describe, expect, test } from 'vitest'

import { addSkills, parseSkills } from './profile'

describe('parseSkills', () => {
  test('splits on commas and trims whitespace', () => {
    expect(parseSkills(' Python, React , SQL ')).toEqual(['Python', 'React', 'SQL'])
  })

  test('drops empty entries', () => {
    expect(parseSkills('Python,, ,React,')).toEqual(['Python', 'React'])
  })

  test('removes duplicates ignoring case and keeps the first spelling', () => {
    expect(parseSkills('React, react, REACT, Go')).toEqual(['React', 'Go'])
  })

  test('returns an empty list for empty input', () => {
    expect(parseSkills('')).toEqual([])
  })
})

describe('addSkills', () => {
  test('adds new skills after the existing ones', () => {
    expect(addSkills(['Python'], 'React, SQL')).toEqual(['Python', 'React', 'SQL'])
  })

  test('ignores skills that are already there', () => {
    expect(addSkills(['Python'], 'python')).toEqual(['Python'])
  })
})
