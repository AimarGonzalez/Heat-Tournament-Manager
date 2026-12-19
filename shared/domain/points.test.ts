import { describe, expect, it } from 'vitest'
import { pointsForPosition } from './points'
import type { PointsRow } from './types'

const table: readonly PointsRow[] = [
  { position: 1, points: 9 },
  { position: 2, points: 6 },
  { position: 3, points: 4 },
  { position: 4, points: 3 },
  { position: 5, points: 2 },
  { position: 6, points: 1 },
]

describe('pointsForPosition', () => {
  it('returns the points of the matching row', () => {
    expect(pointsForPosition(1, table)).toBe(9)
    expect(pointsForPosition(6, table)).toBe(1)
  })

  it('returns 0 for a position beyond the table', () => {
    expect(pointsForPosition(7, table)).toBe(0)
    expect(pointsForPosition(40, table)).toBe(0)
  })

  it('returns 0 for any position when the table is empty', () => {
    expect(pointsForPosition(1, [])).toBe(0)
  })

  it('does not depend on row order', () => {
    expect(pointsForPosition(2, [...table].reverse())).toBe(6)
  })

  it('returns the explicit points of a row configured with 0', () => {
    expect(pointsForPosition(7, [...table, { position: 7, points: 0 }])).toBe(0)
  })
})
