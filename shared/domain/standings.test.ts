import { describe, expect, it } from 'vitest'
import { computeStandings } from './standings'
import type { PointsRow, RaceResult } from './types'

const table: readonly PointsRow[] = [
  { position: 1, points: 9 },
  { position: 2, points: 6 },
  { position: 3, points: 4 },
  { position: 4, points: 3 },
]

const result = (raceNumber: number, playerId: string, position: number): RaceResult => ({
  championshipId: 'C1',
  raceNumber,
  playerId,
  tableNumber: 1,
  position,
  updatedBy: 'P0001',
  updatedAt: '2026-01-01T00:00:00Z',
})

const summary = (results: readonly RaceResult[]) =>
  computeStandings(results, table).map((s) => [s.playerId, s.totalPoints, s.rank])

describe('computeStandings', () => {
  it('returns no standings without results', () => {
    expect(computeStandings([], table)).toEqual([])
  })

  it('sums points of all races and orders by total', () => {
    const results = [result(1, 'A', 2), result(1, 'B', 1), result(2, 'A', 1), result(2, 'B', 4)]
    expect(summary(results)).toEqual([
      ['A', 15, 1],
      ['B', 12, 2],
    ])
  })

  it('lists points per race ordered by race number even if input is out of order', () => {
    const results = [result(2, 'A', 1), result(1, 'A', 3)]
    expect(computeStandings(results, table)[0]?.racePoints).toEqual([
      { raceNumber: 1, points: 4 },
      { raceNumber: 2, points: 9 },
    ])
  })

  it('gives 0 points to positions beyond the table', () => {
    expect(summary([result(1, 'A', 9)])).toEqual([['A', 0, 1]])
  })

  it('gives the tie to the player with better position in the last race', () => {
    const results = [result(1, 'A', 1), result(1, 'B', 3), result(2, 'A', 3), result(2, 'B', 1)]
    expect(summary(results)).toEqual([
      ['B', 13, 1],
      ['A', 13, 2],
    ])
  })

  it('is independent of the order of the input results', () => {
    const results = [result(2, 'B', 1), result(1, 'B', 3), result(2, 'A', 3), result(1, 'A', 1)]
    expect(summary(results)).toEqual([
      ['B', 13, 1],
      ['A', 13, 2],
    ])
  })

  it('uses the last race both have a position when one has a later race alone', () => {
    const results = [
      result(1, 'A', 1),
      result(1, 'B', 2),
      result(2, 'A', 4),
      result(2, 'B', 2),
      result(3, 'B', 9),
    ]
    expect(summary(results)).toEqual([
      ['B', 12, 1],
      ['A', 12, 2],
    ])
  })

  it('shares the rank when tied players never coincide in a race', () => {
    const results = [result(1, 'A', 1), result(2, 'B', 1)]
    expect(summary(results)).toEqual([
      ['A', 9, 1],
      ['B', 9, 1],
    ])
  })

  it('shares the rank when tied players have the same position in their last common race', () => {
    const results = [result(1, 'A', 2), result(1, 'B', 2), result(2, 'A', 2), result(2, 'B', 2)]
    expect(summary(results)).toEqual([
      ['A', 12, 1],
      ['B', 12, 1],
    ])
  })

  it('uses competition ranking after a shared rank (1, 1, 3)', () => {
    const results = [result(1, 'A', 1), result(2, 'B', 1), result(1, 'C', 4)]
    expect(summary(results).map((row) => row[2])).toEqual([1, 1, 3])
  })

  describe('with a circular tie-break between three tied players', () => {
    const cycle = [
      result(1, 'A', 2),
      result(1, 'C', 1),
      result(2, 'B', 1),
      result(2, 'C', 2),
      result(3, 'A', 1),
      result(3, 'B', 2),
    ]
    const permutations = [
      cycle,
      [...cycle].reverse(),
      [cycle[3]!, cycle[0]!, cycle[5]!, cycle[1]!, cycle[4]!, cycle[2]!],
      [cycle[4]!, cycle[2]!, cycle[0]!, cycle[5]!, cycle[1]!, cycle[3]!],
    ]

    it('shares the rank among all cycle members, ordered by player id, whatever the input order', () => {
      permutations.forEach((input) => {
        expect(summary(input)).toEqual([
          ['A', 15, 1],
          ['B', 15, 1],
          ['C', 15, 1],
        ])
      })
    })

    it('keeps competition ranking for players behind the cycle', () => {
      const withOthers = [...cycle, result(4, 'D', 1), result(4, 'E', 2)]
      expect(summary(withOthers).map((row) => [row[0], row[2]])).toEqual([
        ['A', 1],
        ['B', 1],
        ['C', 1],
        ['D', 4],
        ['E', 5],
      ])
    })
  })

  it('includes players with results only in some races', () => {
    const results = [result(1, 'A', 1), result(2, 'A', 1), result(2, 'B', 2)]
    expect(summary(results)).toEqual([
      ['A', 18, 1],
      ['B', 6, 2],
    ])
  })

  it('does not mutate its input', () => {
    const results = [result(2, 'A', 1), result(1, 'A', 2)]
    const copy = structuredClone(results)
    computeStandings(results, table)
    expect(results).toEqual(copy)
  })
})
