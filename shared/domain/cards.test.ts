import { describe, expect, it } from 'vitest'
import { cardSets, currentCardSets, sameCardSelection, validateCardSelection } from './cards'
import type { Card } from './types'

const card = (cardId: string, type: Card['type'], active = true): Card => ({ cardId, type, name: cardId, active })
const catalog = [
  card('u1', 'upgrade'),
  card('u2', 'upgrade'),
  card('u3', 'upgrade'),
  card('u4', 'upgrade'),
  card('s1', 'sponsor'),
  card('s2', 'sponsor'),
  card('old', 'upgrade', false),
]

describe('validateCardSelection', () => {
  it('accepts an empty selection', () => {
    expect(validateCardSelection([], catalog)).toEqual({ ok: true, value: [] })
  })

  it('accepts 3 upgrades and any number of sponsors', () => {
    expect(validateCardSelection(['u1', 'u2', 'u3', 's1', 's2'], catalog).ok).toBe(true)
  })

  it('rejects a fourth upgrade card', () => {
    expect(validateCardSelection(['u1', 'u2', 'u3', 'u4'], catalog)).toEqual({
      ok: false,
      error: { reason: 'too_many_upgrades', cardId: null },
    })
  })

  it('rejects unknown cards', () => {
    expect(validateCardSelection(['nope'], catalog)).toEqual({ ok: false, error: { reason: 'unknown_card', cardId: 'nope' } })
  })

  it('rejects inactive cards', () => {
    expect(validateCardSelection(['old'], catalog)).toEqual({ ok: false, error: { reason: 'inactive_card', cardId: 'old' } })
  })

  it('rejects repeated cards', () => {
    expect(validateCardSelection(['s1', 's1'], catalog)).toEqual({ ok: false, error: { reason: 'duplicate_card', cardId: 's1' } })
  })
})

describe('sameCardSelection', () => {
  it('ignores order', () => {
    expect(sameCardSelection(['a', 'b'], ['b', 'a'])).toBe(true)
  })
  it('detects differences', () => {
    expect(sameCardSelection(['a'], ['a', 'b'])).toBe(false)
    expect(sameCardSelection([], [])).toBe(true)
  })
})

describe('cardSets and currentCardSets', () => {
  const rows = [
    { raceNumber: 2, playerId: 'P2', cardId: 'u1' },
    { raceNumber: 1, playerId: 'P1', cardId: 'u1' },
    { raceNumber: 1, playerId: 'P1', cardId: 's1' },
    { raceNumber: 3, playerId: 'P1', cardId: 'u2' },
    { raceNumber: 1, playerId: 'P2', cardId: 's2' },
  ]

  it('groups rows by race and player in order', () => {
    expect(cardSets(rows).map((s) => [s.raceNumber, s.playerId, s.cardIds])).toEqual([
      [1, 'P1', ['u1', 's1']],
      [1, 'P2', ['s2']],
      [2, 'P2', ['u1']],
      [3, 'P1', ['u2']],
    ])
  })

  it('keeps only the latest race with cards of each player', () => {
    expect(currentCardSets(rows).map((s) => [s.playerId, s.raceNumber, s.cardIds])).toEqual([
      ['P1', 3, ['u2']],
      ['P2', 2, ['u1']],
    ])
  })

  it('is empty without rows', () => {
    expect(currentCardSets([])).toEqual([])
  })
})
