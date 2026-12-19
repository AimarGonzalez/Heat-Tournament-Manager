import { describe, expect, it } from 'vitest'
import { buildNewPlayer, nextPlayerId, sameEmail, validateAlias } from './rules'

describe('nextPlayerId', () => {
  it('starts at P0001 when there are no players', () => {
    expect(nextPlayerId([])).toBe('P0001')
  })

  it('continues after the highest id, ignoring malformed ids and gaps', () => {
    expect(nextPlayerId(['P0001', 'P0007', 'x', 'P12'])).toBe('P0013')
  })
})

describe('sameEmail', () => {
  it('ignores case and surrounding whitespace', () => {
    expect(sameEmail(' Boss@Example.COM ', 'boss@example.com')).toBe(true)
    expect(sameEmail('a@x.com', 'b@x.com')).toBe(false)
  })
})

describe('validateAlias', () => {
  it('trims the alias and accepts empty', () => {
    expect(validateAlias('  Speedy ')).toEqual({ ok: true, alias: 'Speedy' })
    expect(validateAlias('   ')).toEqual({ ok: true, alias: '' })
  })

  it('accepts 30 characters and rejects 31 or non strings', () => {
    expect(validateAlias('a'.repeat(30)).ok).toBe(true)
    expect(validateAlias('a'.repeat(31)).ok).toBe(false)
    expect(validateAlias(5).ok).toBe(false)
  })
})

describe('buildNewPlayer', () => {
  it('falls back to the email local part when the token has no name', () => {
    expect(buildNewPlayer('P0001', { email: 'jo@x.com', name: ' ' }, 't').name).toBe('jo')
  })
})
