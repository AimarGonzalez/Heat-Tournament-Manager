import { describe, expect, it } from 'vitest'
import type { Random } from './random'
import {
  assignByCategory,
  assignRandomly,
  emptyTables,
  movePlayer,
  resizeTables,
  type Seat,
} from './tables'

const seededRandom = (seed: number): Random => {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const bench = (ids: readonly string[]): readonly Seat[] => ids.map((playerId) => ({ playerId, tableNumber: null }))
const ids = (prefix: string, n: number): readonly string[] => Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`)
const tableOf = (seats: readonly Seat[], playerId: string) => seats.find((s) => s.playerId === playerId)?.tableNumber
const countAt = (seats: readonly Seat[], table: number) => seats.filter((s) => s.tableNumber === table).length
const tablesUsedBy = (seats: readonly Seat[], players: readonly string[]) =>
  new Set(seats.filter((s) => players.includes(s.playerId)).map((s) => s.tableNumber))

const cat1 = ids('a', 6)
const cat2 = ids('b', 6)
const categoryOf = (playerId: string): number | null => (playerId.startsWith('a') ? 1 : playerId.startsWith('b') ? 2 : null)
const mixed = bench([...cat1, ...cat2])

describe('resizeTables', () => {
  const seated: readonly Seat[] = [
    { playerId: 'p1', tableNumber: 1 },
    { playerId: 'p2', tableNumber: 3 },
    { playerId: 'p3', tableNumber: 4 },
    { playerId: 'p4', tableNumber: null },
  ]

  it('sends players of removed tables to the bench and keeps the rest', () => {
    const result = resizeTables(seated, 3)

    expect(result.map((s) => s.tableNumber)).toEqual([1, 3, null, null])
  })

  it('leaves everything untouched when the count grows', () => {
    expect(resizeTables(seated, 6)).toEqual(seated)
  })

  it('benches everyone with zero tables', () => {
    expect(resizeTables(seated, 0).every((s) => s.tableNumber === null)).toBe(true)
  })

  it('does not mutate its input', () => {
    const copy = JSON.parse(JSON.stringify(seated))
    resizeTables(seated, 1)
    expect(seated).toEqual(copy)
  })
})

describe('assignByCategory', () => {
  it('puts everyone on table 1 when there is one table', () => {
    const result = assignByCategory(mixed, categoryOf, 1, seededRandom(1))

    expect(result.every((s) => s.tableNumber === 1)).toBe(true)
  })

  it('splits categories across two tables', () => {
    const result = assignByCategory(mixed, categoryOf, 2, seededRandom(1))

    expect(tablesUsedBy(result, cat1)).toEqual(new Set([1]))
    expect(tablesUsedBy(result, cat2)).toEqual(new Set([2]))
  })

  it('leaves table 3 empty with three tables', () => {
    const result = assignByCategory(mixed, categoryOf, 3, seededRandom(1))

    expect(tablesUsedBy(result, cat1)).toEqual(new Set([1]))
    expect(tablesUsedBy(result, cat2)).toEqual(new Set([2]))
    expect(countAt(result, 3)).toBe(0)
  })

  it('uses tables 1-2 for category 1 and 3-4 for category 2 with four tables, balanced', () => {
    const result = assignByCategory(mixed, categoryOf, 4, seededRandom(3))

    expect([1, 2, 3, 4].map((t) => countAt(result, t))).toEqual([3, 3, 3, 3])
    expect(tablesUsedBy(result, cat1)).toEqual(new Set([1, 2]))
    expect(tablesUsedBy(result, cat2)).toEqual(new Set([3, 4]))
  })

  it('leaves table 5 empty with five tables', () => {
    const result = assignByCategory(mixed, categoryOf, 5, seededRandom(3))

    expect(countAt(result, 5)).toBe(0)
  })

  it('leaves tables beyond the fifth empty', () => {
    const result = assignByCategory(mixed, categoryOf, 7, seededRandom(3))

    expect([5, 6, 7].map((t) => countAt(result, t))).toEqual([0, 0, 0])
    expect(result.every((s) => s.tableNumber !== null)).toBe(true)
  })

  it('does nothing with zero tables', () => {
    expect(assignByCategory(mixed, categoryOf, 0, seededRandom(1))).toEqual(mixed)
  })

  it('treats a player without category as category 2', () => {
    const result = assignByCategory(bench(['x1']), categoryOf, 2, seededRandom(1))

    expect(tableOf(result, 'x1')).toBe(2)
  })

  it('never moves players that already have a table', () => {
    const start: readonly Seat[] = [{ playerId: 'a1', tableNumber: 2 }, ...bench(['a2', 'b1'])]

    const result = assignByCategory(start, categoryOf, 4, seededRandom(5))

    expect(tableOf(result, 'a1')).toBe(2)
  })

  it('balances counting existing occupants', () => {
    const start: readonly Seat[] = [
      { playerId: 'a1', tableNumber: 1 },
      { playerId: 'a2', tableNumber: 1 },
      ...bench(['a3', 'a4']),
    ]

    const result = assignByCategory(start, categoryOf, 4, seededRandom(5))

    expect(countAt(result, 1)).toBe(2)
    expect(countAt(result, 2)).toBe(2)
  })

  it('is deterministic for the same seed', () => {
    expect(assignByCategory(mixed, categoryOf, 4, seededRandom(9))).toEqual(
      assignByCategory(mixed, categoryOf, 4, seededRandom(9)),
    )
  })

  it('leaves nobody on the bench for any table count from 1 to 8 and any seed', () => {
    for (let tables = 1; tables <= 8; tables++) {
      for (let seed = 1; seed <= 10; seed++) {
        const result = assignByCategory(mixed, categoryOf, tables, seededRandom(seed))
        expect(result.every((s) => s.tableNumber !== null)).toBe(true)
      }
    }
  })
})

describe('assignRandomly', () => {
  const players = bench(ids('p', 10))

  it('balances players across all tables', () => {
    const result = assignRandomly(players, 3, seededRandom(2))
    const counts = [1, 2, 3].map((t) => countAt(result, t)).sort()

    expect(counts).toEqual([3, 3, 4])
  })

  it('keeps seated players where they are and balances around them', () => {
    const start: readonly Seat[] = [
      { playerId: 'q1', tableNumber: 1 },
      { playerId: 'q2', tableNumber: 1 },
      ...bench(['p1', 'p2']),
    ]

    const result = assignRandomly(start, 2, seededRandom(2))

    expect(tableOf(result, 'q1')).toBe(1)
    expect(countAt(result, 1)).toBe(2)
    expect(countAt(result, 2)).toBe(2)
  })

  it('does nothing with zero tables', () => {
    expect(assignRandomly(players, 0, seededRandom(1))).toEqual(players)
  })

  it('is deterministic for the same seed', () => {
    expect(assignRandomly(players, 4, seededRandom(8))).toEqual(assignRandomly(players, 4, seededRandom(8)))
  })

  it('leaves nobody on the bench for any table count from 1 to 8 and any seed', () => {
    for (let tables = 1; tables <= 8; tables++) {
      for (let seed = 1; seed <= 10; seed++) {
        const result = assignRandomly(players, tables, seededRandom(seed))
        expect(result.every((s) => s.tableNumber !== null)).toBe(true)
      }
    }
  })
})

describe('emptyTables', () => {
  it('sends everyone to the bench', () => {
    const result = emptyTables([{ playerId: 'p1', tableNumber: 2 }, { playerId: 'p2', tableNumber: null }])

    expect(result.map((s) => s.tableNumber)).toEqual([null, null])
  })
})

describe('movePlayer', () => {
  const start: readonly Seat[] = [{ playerId: 'p1', tableNumber: 1 }, { playerId: 'p2', tableNumber: null }]

  it('moves a player to another table', () => {
    const result = movePlayer(start, 'p2', 2, 3)

    expect(result).toEqual({
      ok: true,
      value: [{ playerId: 'p1', tableNumber: 1 }, { playerId: 'p2', tableNumber: 2 }],
    })
  })

  it('moves a player to the bench', () => {
    const result = movePlayer(start, 'p1', null, 3)

    expect(result.ok && tableOf(result.value, 'p1')).toBe(null)
  })

  it('rejects an unknown player', () => {
    expect(movePlayer(start, 'zz', 1, 3)).toEqual({ ok: false, error: 'unknown_player' })
  })

  it('rejects a table above the count', () => {
    expect(movePlayer(start, 'p1', 4, 3)).toEqual({ ok: false, error: 'table_out_of_range' })
  })

  it('rejects table 0 and non-integer tables', () => {
    expect(movePlayer(start, 'p1', 0, 3)).toEqual({ ok: false, error: 'table_out_of_range' })
    expect(movePlayer(start, 'p1', 1.5, 3)).toEqual({ ok: false, error: 'table_out_of_range' })
  })
})
