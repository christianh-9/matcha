import { describe, expect, test} from 'vitest'

import { parseSkills } from './profile'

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