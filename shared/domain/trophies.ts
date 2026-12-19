import type { PlayerStanding } from './standings'

export type Podium = {
  readonly gold: readonly string[]
  readonly silver: readonly string[]
  readonly bronze: readonly string[]
}

export type ClosedChampionship = {
  readonly standings: readonly PlayerStanding[]
}

export type TrophyRoomEntry = {
  readonly playerId: string
  readonly gold: number
  readonly silver: number
  readonly bronze: number
  readonly seasonPoints: number
}

const idsWithRank = (standings: readonly Pick<PlayerStanding, 'playerId' | 'rank'>[], rank: number) =>
  standings.filter((s) => s.rank === rank).map((s) => s.playerId)

export const championshipTrophies = (
  standings: readonly Pick<PlayerStanding, 'playerId' | 'rank'>[],
): Podium => ({
  gold: idsWithRank(standings, 1),
  silver: idsWithRank(standings, 2),
  bronze: idsWithRank(standings, 3),
})

const countIn = (podiums: readonly Podium[], medal: keyof Podium, playerId: string): number =>
  podiums.filter((podium) => podium[medal].includes(playerId)).length

export const trophyRoom = (closed: readonly ClosedChampionship[]): readonly TrophyRoomEntry[] => {
  const podiums = closed.map((c) => championshipTrophies(c.standings))
  const standings = closed.flatMap((c) => c.standings)
  const playerIds = [...new Set(standings.map((s) => s.playerId))]
  const entries = playerIds.map((playerId) => ({
    playerId,
    gold: countIn(podiums, 'gold', playerId),
    silver: countIn(podiums, 'silver', playerId),
    bronze: countIn(podiums, 'bronze', playerId),
    seasonPoints: standings
      .filter((s) => s.playerId === playerId)
      .reduce((sum, s) => sum + s.totalPoints, 0),
  }))
  return [...entries].sort(
    (a, b) =>
      b.gold - a.gold ||
      b.silver - a.silver ||
      b.bronze - a.bronze ||
      b.seasonPoints - a.seasonPoints ||
      a.playerId.localeCompare(b.playerId),
  )
}
