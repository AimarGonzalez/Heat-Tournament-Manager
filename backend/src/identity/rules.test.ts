import { describe, expect, it } from 'vitest'
import { buildNewPlayer, nextPlayerId, sameEmail } from './rules'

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

describe('buildNewPlayer', () => {
  it('falls back to the email local part when the token has no name', () => {
    expect(buildNewPlayer('P0001', { email: 'jo@x.com', name: ' ' }, 't').name).toBe('jo')
  })
})
