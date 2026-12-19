import { pointsForPosition } from './points'
import type { PointsRow, RaceResult } from './types'

export type RacePoints = {
  readonly raceNumber: number
  readonly points: number
}

export type PlayerStanding = {
  readonly playerId: string
  readonly totalPoints: number
  readonly rank: number
  readonly racePoints: readonly RacePoints[]
}

type PlayerRaces = {
  readonly playerId: string
  readonly totalPoints: number
  readonly positions: readonly Pick<RaceResult, 'raceNumber' | 'position'>[]
  readonly racePoints: readonly RacePoints[]
}

const groupByPlayer = (
  results: readonly RaceResult[],
  pointsTable: readonly PointsRow[],
): readonly PlayerRaces[] => {
  const playerIds = [...new Set(results.map((result) => result.playerId))]
  return playerIds.map((playerId) => {
    const own = [...results.filter((result) => result.playerId === playerId)].sort(
      (a, b) => a.raceNumber - b.raceNumber,
    )
    const racePoints = own.map((result) => ({
      raceNumber: result.raceNumber,
      points: pointsForPosition(result.position, pointsTable),
    }))
    return {
      playerId,
      totalPoints: racePoints.reduce((sum, race) => sum + race.points, 0),
      positions: own,
      racePoints,
    }
  })
}

const lastCommonRacePositions = (
  a: PlayerRaces,
  b: PlayerRaces,
): { readonly a: number; readonly b: number } | null => {
  const common = a.positions.flatMap((own) => {
      const other = b.positions.find((candidate) => candidate.raceNumber === own.raceNumber)
      return other === undefined ? [] : [{ raceNumber: own.raceNumber, a: own.position, b: other.position }]
    })
  return [...common].sort((x, y) => y.raceNumber - x.raceNumber)[0] ?? null
}

const compareTieBreak = (a: PlayerRaces, b: PlayerRaces): number => {
  const last = lastCommonRacePositions(a, b)
  return last === null ? 0 : last.a - last.b
}

const isTotalPreorder = (group: readonly PlayerRaces[]): boolean =>
  group.every((a) =>
    group.every((b) =>
      group.every((c) => compareTieBreak(a, b) > 0 || compareTieBreak(b, c) > 0 || compareTieBreak(a, c) <= 0),
    ),
  )

const byPlayerId = (a: PlayerRaces, b: PlayerRaces): number => a.playerId.localeCompare(b.playerId)

// A circular tie-break (A beats B, B beats C, C beats A) has no valid order: the whole group shares the rank.
const orderTiedGroup = (group: readonly PlayerRaces[]): readonly (readonly PlayerRaces[])[] => {
  if (!isTotalPreorder(group)) return [[...group].sort(byPlayerId)]
  const sorted = [...group].sort((a, b) => compareTieBreak(a, b) || byPlayerId(a, b))
  return sorted.reduce<readonly (readonly PlayerRaces[])[]>((tiers, player) => {
    const lastTier = tiers[tiers.length - 1]
    const sameTier = lastTier !== undefined && compareTieBreak(lastTier[0]!, player) === 0
    return sameTier ? [...tiers.slice(0, -1), [...lastTier, player]] : [...tiers, [player]]
  }, [])
}

const groupByPoints = (players: readonly PlayerRaces[]): readonly (readonly PlayerRaces[])[] => {
  const totals = [...new Set(players.map((p) => p.totalPoints))].sort((a, b) => b - a)
  return totals.map((total) => players.filter((p) => p.totalPoints === total))
}

export const computeStandings = (
  results: readonly RaceResult[],
  pointsTable: readonly PointsRow[],
): readonly PlayerStanding[] => {
  const tiers = groupByPoints(groupByPlayer(results, pointsTable)).flatMap(orderTiedGroup)
  return tiers.flatMap((tier, tierIndex) => {
    const rank = tiers.slice(0, tierIndex).reduce((count, previous) => count + previous.length, 0) + 1
    return tier.map((player) => ({
      playerId: player.playerId,
      totalPoints: player.totalPoints,
      rank,
      racePoints: player.racePoints,
    }))
  })
}
