import { describe, expect, it } from 'vitest'
import { displayName } from './types'

describe('displayName', () => {
  it('returns the alias when it is set', () => {
    expect(displayName({ name: 'Aimar', alias: 'Turbo' })).toBe('Turbo')
  })

  it('returns the name when the alias is empty', () => {
    expect(displayName({ name: 'Aimar', alias: '' })).toBe('Aimar')
  })

  it('returns the name when the alias is only whitespace', () => {
    expect(displayName({ name: 'Aimar', alias: '   ' })).toBe('Aimar')
  })

  it('trims the alias', () => {
    expect(displayName({ name: 'Aimar', alias: ' Turbo ' })).toBe('Turbo')
  })
})
