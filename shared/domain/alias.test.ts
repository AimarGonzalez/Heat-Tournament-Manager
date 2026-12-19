import { describe, expect, it } from 'vitest'
import { MAX_ALIAS_LENGTH, validateAlias } from './alias'

describe('validateAlias', () => {
  it('trims surrounding whitespace', () => {
    expect(validateAlias('  Turbo  ')).toEqual({ ok: true, value: 'Turbo' })
  })

  it('allows an empty alias, which clears it', () => {
    expect(validateAlias('')).toEqual({ ok: true, value: '' })
  })

  it('turns a whitespace-only alias into an empty one', () => {
    expect(validateAlias('   ')).toEqual({ ok: true, value: '' })
  })

  it('accepts exactly the maximum length', () => {
    const alias = 'x'.repeat(MAX_ALIAS_LENGTH)
    expect(validateAlias(alias)).toEqual({ ok: true, value: alias })
  })

  it('rejects an alias longer than the maximum', () => {
    expect(validateAlias('x'.repeat(MAX_ALIAS_LENGTH + 1))).toEqual({ ok: false, error: 'too_long' })
  })

  it('measures the length after trimming', () => {
    expect(validateAlias(` ${'x'.repeat(MAX_ALIAS_LENGTH)} `).ok).toBe(true)
  })
})
