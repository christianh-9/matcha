import { describe, expect, test } from 'vitest'

import { addSkills, parseSkills, emptyProfile, migrateProfile } from './profile'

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

describe('migrateProfile', () => {
  test('fills in missing fields', () => {
    expect(migrateProfile({ email: 'ada@example.com' })).toEqual({
      ...emptyProfile,
      email: 'ada@example.com',
    })
  })

  test('splits an old full name into first and last name', () => {
    const profile = migrateProfile({ name: 'Ada King Lovelace' })

    expect(profile.firstName).toBe('Ada')
    expect(profile.lastName).toBe('King Lovelace')
    expect(profile).not.toHaveProperty('name')
  })

  test('keeps first and last name when they are already set', () => {
    const porfile = migrateProfile({ name: 'Old Name', firstName: 'Ada', lastName: 'Lovelace' })

    expect([porfile.firstName, porfile.lastName]).toEqual(['Ada', 'Lovelace'])
  })
})
