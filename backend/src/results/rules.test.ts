import { describe, expect, it } from 'vitest'
import { raceResult } from '../testing/fixtures'
import { diffResults, validatePositions } from './rules'

const table = ['P0001', 'P0002', 'P0003']

describe('validatePositions', () => {
  it('accepts a partial set of unique positions within the table size', () => {
    const entries = [{ playerId: 'P0002', position: 3 }]
    expect(validatePositions(entries, table)).toEqual({ ok: true, value: entries })
  })

  it.each([
    ['empty', []],
    ['player outside the table', [{ playerId: 'P0009', position: 1 }]],
    ['repeated player', [{ playerId: 'P0001', position: 1 }, { playerId: 'P0001', position: 2 }]],
    ['position 0', [{ playerId: 'P0001', position: 0 }]],
    ['position above the table size', [{ playerId: 'P0001', position: 4 }]],
    ['non integer position', [{ playerId: 'P0001', position: 1.5 }]],
    ['repeated position', [{ playerId: 'P0001', position: 2 }, { playerId: 'P0002', position: 2 }]],
  ])('rejects %s', (_name, entries) => {
    expect(validatePositions(entries, table).ok).toBe(false)
  })
})

describe('diffResults', () => {
  const existing = [raceResult('c', 1, 'P0001', 1, 1), raceResult('c', 1, 'P0002', 1, 2)]

  it('separates new rows, changed positions and ignores identical ones', () => {
    const incoming = [
      raceResult('c', 1, 'P0001', 1, 1),
      raceResult('c', 1, 'P0002', 1, 3),
      raceResult('c', 2, 'P0001', 1, 2),
    ]
    const diff = diffResults(existing, incoming)
    expect(diff.added).toEqual([incoming[2]])
    expect(diff.changed).toEqual([{ before: existing[1], after: incoming[1] }])
  })

  it('is empty when nothing changes', () => {
    expect(diffResults(existing, existing)).toEqual({ added: [], changed: [] })
  })
})
