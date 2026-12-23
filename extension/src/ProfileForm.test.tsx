import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import {afterEach, beforeEach, expect, test, vi } from 'vitest'

import { emptyProfile} from './profile'
import ProfileForm from './ProfileForm'

let stored: Record<string, unknown>

beforeEach(() => {
    stored ={}
    vi.stubGlobal('chrome', {
        storage: {
            local: {
                get: async (key: string) => ({ [key]: stored[key] }),
                set: async (items: Record<string, unknown>) => {
                    Object.assign(stored, items)
                },
            },
        },
    })
})

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('saves the profile with parsed skills', async () => {
    render(<ProfileForm />)

    fireEvent.change(await screen.findByLabelText('Name'), {
        target: {value: 'Ada Lovelace' } })
    fireEvent.change(screen.getByLabelText('Skills (comma-separated)'), {
        target: { value: 'Python, react, python'},
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save'}))

    await screen.findByRole('status')
    expect(stored.profile).toEqual({ ...emptyProfile, name: 'Ada Lovelace', skills: ['Python' ,'react']})
})

test('loads a saved profile', async () => {
    stored.profile = { ...emptyProfile, name: 'Ada Lovelace', skills: ['Python', "SQL"]}
    
    render(<ProfileForm/>)

    expect(await screen.findByLabelText('Name')).toHaveProperty('value', 'Ada Lovelace')
    expect(screen.getByLabelText('Skills (comma-separated)')).toHaveProperty('value', 'Python, SQL')
})

