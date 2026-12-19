import type { PlayerRace } from '@shared/api/contract'

export const describePending = (
  entries: readonly PlayerRace[],
  names: ReadonlyMap<string, string>,
): readonly string[] =>
  [...entries]
    .sort((a, b) => a.raceNumber - b.raceNumber || a.playerId.localeCompare(b.playerId))
    .map((entry) => `Carrera ${entry.raceNumber} · ${names.get(entry.playerId) ?? entry.playerId}`)
