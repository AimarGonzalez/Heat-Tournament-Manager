import { shuffle, type Random } from './random'

export type Seat = {
  readonly playerId: string
  readonly tableNumber: number | null
}

export type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E }

export type MoveError = 'unknown_player' | 'table_out_of_range'

const range = (from: number, to: number): readonly number[] =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)

export const resizeTables = <T extends Seat>(assignments: readonly T[], newCount: number): readonly T[] =>
  assignments.map((a) => (a.tableNumber !== null && a.tableNumber > newCount ? { ...a, tableNumber: null } : a))

export const emptyTables = <T extends Seat>(assignments: readonly T[]): readonly T[] =>
  assignments.map((a) => (a.tableNumber === null ? a : { ...a, tableNumber: null }))

const categoryTables = (category: 1 | 2, tableCount: number): readonly number[] => {
  if (tableCount <= 0) return []
  if (tableCount === 1) return [1]
  if (tableCount <= 3) return [category]
  return category === 1 ? [1, 2] : [3, 4]
}

const countByTable = (assignments: readonly Seat[]): ReadonlyMap<number, number> =>
  assignments.reduce((counts, a) => {
    if (a.tableNumber === null) return counts
    return new Map(counts).set(a.tableNumber, (counts.get(a.tableNumber) ?? 0) + 1)
  }, new Map<number, number>())

const pickLeastPopulated = (
  tables: readonly number[],
  counts: ReadonlyMap<number, number>,
  random: Random,
): number => {
  const load = (table: number) => counts.get(table) ?? 0
  const min = Math.min(...tables.map(load))
  const candidates = tables.filter((table) => load(table) === min)
  return candidates[Math.floor(random() * candidates.length)] as number
}

const seatBenchPlayers = <T extends Seat>(
  assignments: readonly T[],
  tablesFor: (playerId: string) => readonly number[],
  random: Random,
): readonly T[] => {
  const bench = shuffle(
    assignments.filter((a) => a.tableNumber === null && tablesFor(a.playerId).length > 0),
    random,
  )
  const { placed } = bench.reduce(
    (state, player) => {
      const table = pickLeastPopulated(tablesFor(player.playerId), state.counts, random)
      return {
        counts: new Map(state.counts).set(table, (state.counts.get(table) ?? 0) + 1),
        placed: new Map(state.placed).set(player.playerId, table),
      }
    },
    { counts: countByTable(assignments), placed: new Map<string, number>() },
  )
  return assignments.map((a) => (placed.has(a.playerId) ? { ...a, tableNumber: placed.get(a.playerId) as number } : a))
}

export const assignByCategory = <T extends Seat>(
  assignments: readonly T[],
  categoryOf: (playerId: string) => number | null,
  tableCount: number,
  random: Random,
): readonly T[] =>
  seatBenchPlayers(
    assignments,
    (playerId) => categoryTables((categoryOf(playerId) ?? 2) === 1 ? 1 : 2, tableCount),
    random,
  )

export const assignRandomly = <T extends Seat>(
  assignments: readonly T[],
  tableCount: number,
  random: Random,
): readonly T[] => {
  const all = range(1, tableCount)
  return seatBenchPlayers(assignments, () => all, random)
}

export const movePlayer = <T extends Seat>(
  assignments: readonly T[],
  playerId: string,
  tableNumber: number | null,
  tableCount: number,
): Result<readonly T[], MoveError> => {
  if (!assignments.some((a) => a.playerId === playerId)) return { ok: false, error: 'unknown_player' }
  if (tableNumber !== null && (!Number.isInteger(tableNumber) || tableNumber < 1 || tableNumber > tableCount)) {
    return { ok: false, error: 'table_out_of_range' }
  }
  return {
    ok: true,
    value: assignments.map((a) => (a.playerId === playerId ? { ...a, tableNumber } : a)),
  }
}
