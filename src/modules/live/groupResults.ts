import type { LiveChampionship, LiveResult } from '@shared/api/contract'

type Placed = Pick<LiveResult, 'raceNumber' | 'tableNumber' | 'position'>

export type TableResults<R extends Placed> = {
  readonly tableNumber: number
  readonly results: readonly R[]
}

export type RaceResultsGroup<R extends Placed> = {
  readonly raceNumber: number
  readonly tables: readonly TableResults<R>[]
}

const unique = (values: readonly number[]): readonly number[] =>
  [...new Set(values)].sort((a, b) => a - b)

export const groupResultsByRace = <R extends Placed>(
  results: readonly R[],
): readonly RaceResultsGroup<R>[] =>
  unique(results.map((result) => result.raceNumber)).map((raceNumber) => {
    const ofRace = results.filter((result) => result.raceNumber === raceNumber)
    return {
      raceNumber,
      tables: unique(ofRace.map((result) => result.tableNumber)).map((tableNumber) => ({
        tableNumber,
        results: ofRace
          .filter((result) => result.tableNumber === tableNumber)
          .sort((a, b) => a.position - b.position),
      })),
    }
  })

export const playerNames = (live: LiveChampionship): ReadonlyMap<string, string> =>
  new Map(
    [
      ...live.standings.map((standing) => standing.player),
      ...live.tables.flatMap((table) => table.players),
      ...live.bench,
    ].map((player) => [player.playerId, player.displayName]),
  )
