import type { FinishedChampionship, PublicChampionship } from '@shared/api/contract'
import { computeStandings } from '@shared/domain/standings'
import { championshipTrophies } from '@shared/domain/trophies'
import type { Championship, Player, PointsRow, RaceResult } from '@shared/domain/types'
import { toPublicPlayer } from '../privacy/projections'
import { withUnrankedPlayers } from './projection'

export type FinishedInput = {
  readonly championship: Championship
  readonly publicChampionship: PublicChampionship
  readonly allPlayers: readonly Player[]
  readonly registeredPlayers: readonly Player[]
  readonly results: readonly RaceResult[]
  readonly pointsTable: readonly PointsRow[]
}

export const buildFinishedChampionship = (input: FinishedInput): FinishedChampionship => {
  const playerOf = (playerId: string) => input.allPlayers.find((p) => p.playerId === playerId)
  const ranked = computeStandings(input.results, input.pointsTable).flatMap((standing) => {
    const player = playerOf(standing.playerId)
    return player === undefined ? [] : [{ standing, player }]
  })
  const medal = (ids: readonly string[]) =>
    ids.flatMap((id) => {
      const player = playerOf(id)
      return player === undefined ? [] : [toPublicPlayer(player)]
    })
  const trophies = championshipTrophies(ranked.map((r) => r.standing))
  return {
    ...input.publicChampionship,
    closedAt: input.championship.closedAt,
    forcedClose: input.championship.forcedClose,
    standings: withUnrankedPlayers(
      ranked.map(({ standing, player }) => ({
        player: toPublicPlayer(player),
        totalPoints: standing.totalPoints,
        rank: standing.rank,
      })),
      input.registeredPlayers,
    ),
    podium: { gold: medal(trophies.gold), silver: medal(trophies.silver), bronze: medal(trophies.bronze) },
  }
}
