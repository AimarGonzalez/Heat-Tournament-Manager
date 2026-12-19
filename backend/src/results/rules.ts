import type { Result } from '@shared/domain/tables'
import type { RaceResult } from '@shared/domain/types'

export type PositionInput = {
  readonly playerId: string
  readonly position: number
}

export type ResultChange = {
  readonly before: RaceResult
  readonly after: RaceResult
}

export type ResultsDiff = {
  readonly added: readonly RaceResult[]
  readonly changed: readonly ResultChange[]
}

const isDuplicated = <T>(values: readonly T[]): boolean => new Set(values).size !== values.length

export const validatePositions = (
  entries: readonly PositionInput[],
  tablePlayers: readonly string[],
): Result<readonly PositionInput[], string> => {
  if (entries.length === 0) return { ok: false, error: 'positions must not be empty' }
  if (entries.some((e) => !tablePlayers.includes(e.playerId))) {
    return { ok: false, error: 'positions can only be set for players seated at that table' }
  }
  if (isDuplicated(entries.map((e) => e.playerId))) {
    return { ok: false, error: 'a player appears more than once' }
  }
  const size = tablePlayers.length
  if (entries.some((e) => !Number.isInteger(e.position) || e.position < 1 || e.position > size)) {
    return { ok: false, error: `positions must be integers between 1 and ${size}` }
  }
  if (isDuplicated(entries.map((e) => e.position))) {
    return { ok: false, error: 'positions must be unique' }
  }
  return { ok: true, value: entries }
}

export const diffResults = (
  existing: readonly RaceResult[],
  incoming: readonly RaceResult[],
): ResultsDiff => {
  const before = (result: RaceResult) =>
    existing.find((e) => e.raceNumber === result.raceNumber && e.playerId === result.playerId)
  return {
    added: incoming.filter((result) => before(result) === undefined),
    changed: incoming.flatMap((after) => {
      const previous = before(after)
      return previous !== undefined && previous.position !== after.position
        ? [{ before: previous, after }]
        : []
    }),
  }
}

export const changeKey = (result: Pick<RaceResult, 'championshipId' | 'raceNumber' | 'playerId'>): string =>
  `${result.championshipId}/${result.raceNumber}/${result.playerId}`
