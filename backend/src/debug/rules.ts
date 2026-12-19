import { shuffle, type Random } from '@shared/domain/random'
import type { Player, RaceResult, Registration, TableAssignment } from '@shared/domain/types'
import { nextPlayerId } from '../identity/rules'

export const DEBUG_RACE_COUNT = 3
export const DEBUG_TABLE_COUNT = 2

const idNumber = (playerId: string): string => String(Number(playerId.slice(1)))

export const buildDebugPlayers = (
  count: number,
  existingIds: readonly string[],
  createdAt: string,
): readonly Player[] =>
  Array.from({ length: count }).reduce<readonly Player[]>((created, _, index) => {
    const playerId = nextPlayerId([...existingIds, ...created.map((p) => p.playerId)])
    return [
      ...created,
      {
        playerId,
        email: `debug+${idNumber(playerId)}@example.invalid`,
        name: `Debug Player ${index + 1}`,
        alias: '',
        category: null,
        avatarUrl: '',
        createdAt,
      },
    ]
  }, [])

export const buildDebugRegistrations = (
  championshipId: string,
  players: readonly Player[],
  registeredAt: string,
): readonly Registration[] =>
  players.map((player) => ({
    championshipId,
    playerId: player.playerId,
    registeredAt,
    source: 'manual',
    paid: true,
    paidAt: registeredAt,
  }))

export const nextSeasonId = (year: string, existingIds: readonly string[]): string => {
  const free = (candidate: string, n: number): string =>
    existingIds.includes(candidate) ? free(`${year}-${n + 1}`, n + 1) : candidate
  return free(year, 1)
}

export const nextChampionshipId = (seasonId: string, existingIds: readonly string[]): string => {
  const highest = existingIds
    .map((id) => (id.startsWith(`${seasonId}-`) ? /^(\d+)$/.exec(id.slice(seasonId.length + 1)) : null))
    .reduce((max, match) => (match === null ? max : Math.max(max, Number(match[1]))), 0)
  return `${seasonId}-${String(highest + 1).padStart(2, '0')}`
}

export const randomRaceResults = (
  championshipId: string,
  raceNumber: number,
  seats: readonly TableAssignment[],
  random: Random,
  updatedAt: string,
): readonly RaceResult[] => {
  const tables = [...new Set(seats.flatMap((s) => (s.tableNumber === null ? [] : [s.tableNumber])))].sort(
    (a, b) => a - b,
  )
  return tables.flatMap((tableNumber) => {
    const players = seats
      .filter((s) => s.tableNumber === tableNumber)
      .map((s) => s.playerId)
      .sort()
    const positions = shuffle(
      players.map((_, i) => i + 1),
      random,
    )
    return players.map((playerId, i) => ({
      championshipId,
      raceNumber,
      playerId,
      tableNumber,
      position: positions[i] as number,
      updatedBy: players[0] as string,
      updatedAt,
    }))
  })
}
