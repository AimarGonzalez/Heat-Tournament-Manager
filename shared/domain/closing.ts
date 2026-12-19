import type { RaceResult, TableAssignment, Validation } from './types'
import { REQUIRED_VALIDATIONS } from './validation'

export type PlayerRace = {
  readonly raceNumber: number
  readonly playerId: string
}

export type ClosingInput = {
  readonly raceCount: number
  readonly assignments: readonly Pick<TableAssignment, 'playerId' | 'tableNumber'>[]
  readonly results: readonly Pick<RaceResult, 'raceNumber' | 'playerId'>[]
  readonly validations: readonly Pick<Validation, 'raceNumber' | 'playerId' | 'kind' | 'validatorId'>[]
}

export type ClosingEvaluation = {
  readonly missingResults: readonly PlayerRace[]
  readonly unvalidatedPositions: readonly PlayerRace[]
  readonly participantCanClose: boolean
  readonly adminMustForce: boolean
}

const keyOf = (race: PlayerRace): string => `${race.raceNumber}|${race.playerId}`

export const evaluateClosing = ({ raceCount, assignments, results, validations }: ClosingInput): ClosingEvaluation => {
  const seatedIds = assignments.filter((a) => a.tableNumber !== null).map((a) => a.playerId)
  const races = Array.from({ length: Math.max(0, raceCount) }, (_, i) => i + 1)
  const expected: readonly PlayerRace[] = races.flatMap((raceNumber) => seatedIds.map((playerId) => ({ raceNumber, playerId })))

  const withResult = new Set(results.map(keyOf))
  const validatorsByPosition = validations
    .filter((v) => v.kind === 'position')
    .reduce((map, v) => {
      const key = keyOf(v)
      return new Map(map).set(key, new Set(map.get(key)).add(v.validatorId))
    }, new Map<string, ReadonlySet<string>>())

  const missingResults = expected.filter((e) => !withResult.has(keyOf(e)))
  const unvalidatedPositions = expected.filter(
    (e) => withResult.has(keyOf(e)) && (validatorsByPosition.get(keyOf(e))?.size ?? 0) < REQUIRED_VALIDATIONS,
  )
  const participantCanClose = missingResults.length === 0 && unvalidatedPositions.length === 0

  return { missingResults, unvalidatedPositions, participantCanClose, adminMustForce: !participantCanClose }
}
