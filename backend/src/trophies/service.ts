import type { PublicSeason, TrophyRoomEntry } from '@shared/api/contract'
import { computeStandings } from '@shared/domain/standings'
import { trophyRoom } from '@shared/domain/trophies'
import type { Championship, Player, PointsRow, RaceResult, Season } from '@shared/domain/types'
import { toPublicPlayer } from '../privacy/projections'

export type TrophyRoomData = {
  readonly seasons: readonly PublicSeason[]
  readonly entriesBySeason: Readonly<Record<string, readonly TrophyRoomEntry[]>>
}

export type TrophyRoomInput = {
  readonly seasons: readonly Season[]
  readonly championships: readonly Championship[]
  readonly results: readonly RaceResult[]
  readonly players: readonly Player[]
  readonly pointsTable: readonly PointsRow[]
}

// Newest season first.
export const toPublicSeasons = (seasons: readonly Season[]): readonly PublicSeason[] =>
  [...seasons]
    .sort((a, b) => b.seasonId.localeCompare(a.seasonId))
    .map((s) => ({ seasonId: s.seasonId, name: s.name, isCurrent: s.isCurrent }))

const entriesOf = (seasonId: string, input: TrophyRoomInput): readonly TrophyRoomEntry[] => {
  const closed = input.championships
    .filter((c) => c.seasonId === seasonId && c.status === 'closed')
    .map((c) => ({
      standings: computeStandings(
        input.results.filter((r) => r.championshipId === c.championshipId),
        input.pointsTable,
      ),
    }))
  return trophyRoom(closed).flatMap(({ playerId, ...counts }) => {
    const player = input.players.find((p) => p.playerId === playerId)
    return player === undefined ? [] : [{ player: toPublicPlayer(player), ...counts }]
  })
}

export const buildTrophyRoomData = (input: TrophyRoomInput): TrophyRoomData => ({
  seasons: toPublicSeasons(input.seasons),
  entriesBySeason: Object.fromEntries(input.seasons.map((s) => [s.seasonId, entriesOf(s.seasonId, input)])),
})

export const pickSeason = (
  seasons: readonly PublicSeason[],
  seasonId: string | null,
): PublicSeason | null =>
  seasonId === null ? (seasons.find((s) => s.isCurrent) ?? null) : (seasons.find((s) => s.seasonId === seasonId) ?? null)
