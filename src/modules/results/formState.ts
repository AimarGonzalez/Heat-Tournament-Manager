import type { LiveChampionship, LiveResult, LiveTable, PositionEntry } from '@shared/api/contract'

export type PositionDraft = Readonly<Record<string, string>>

export const tableOf = (live: LiveChampionship, playerId: string | null): LiveTable | null =>
  live.tables.find((table) => table.players.some((player) => player.playerId === playerId)) ?? null

export const resultsFor = (
  live: LiveChampionship,
  raceNumber: number,
  tableNumber: number,
): readonly LiveResult[] =>
  live.results.filter((result) => result.raceNumber === raceNumber && result.tableNumber === tableNumber)

export const draftFromResults = (
  results: readonly Pick<LiveResult, 'playerId' | 'position'>[],
): PositionDraft =>
  Object.fromEntries(results.map((result) => [result.playerId, String(result.position)]))

export const entriesFromDraft = (draft: PositionDraft): readonly PositionEntry[] =>
  Object.entries(draft)
    .filter(([, position]) => position !== '')
    .map(([playerId, position]) => ({ playerId, position: Number(position) }))

export const samePositions = (a: PositionDraft, b: PositionDraft): boolean => {
  const left = entriesFromDraft(a)
  return left.length === entriesFromDraft(b).length && left.every((entry) => b[entry.playerId] === String(entry.position))
}

export const lastSave = <R extends Pick<LiveResult, 'updatedAt'>>(results: readonly R[]): R | null =>
  results.reduce<R | null>(
    (latest, result) => (latest === null || result.updatedAt > latest.updatedAt ? result : latest),
    null,
  )

export const visibleTables = (
  live: LiveChampionship,
  isAdmin: boolean,
  playerId: string | null,
): readonly LiveTable[] => {
  if (isAdmin) return live.tables
  const own = tableOf(live, playerId)
  return own === null ? [] : [own]
}
