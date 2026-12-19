import type { ChangeLogEntry, RaceResult } from '@shared/domain/types'
import { logChanges } from '../audit/service'
import type { Deps } from '../deps'
import { clearPositionValidations } from '../validation/service'
import { changeKey, diffResults } from './rules'
import { resultsTable } from './tables'

export const listResults = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
): readonly RaceResult[] =>
  deps.store.readAll(resultsTable).filter((r) => r.championshipId === championshipId)

export const appendResults = (deps: Pick<Deps, 'store'>, results: readonly RaceResult[]): void =>
  results.forEach((result) => deps.store.append(resultsTable, result))

const logEntry = (
  actorId: string,
  timestamp: string,
  result: RaceResult,
  oldValue: string,
): ChangeLogEntry => ({
  timestamp,
  actorId,
  entity: 'Result',
  entityKey: changeKey(result),
  oldValue,
  newValue: String(result.position),
})

export const saveResults = (
  deps: Pick<Deps, 'store' | 'clock'>,
  championshipId: string,
  incoming: readonly RaceResult[],
  actorId: string,
): void =>
  deps.store.withLock(() => {
    const { added, changed } = diffResults(listResults(deps, championshipId), incoming)
    const timestamp = deps.clock().toISOString()
    appendResults(deps, added)
    changed.forEach(({ after }) => {
      deps.store.update(
        resultsTable,
        (row) =>
          row.championshipId === after.championshipId &&
          row.raceNumber === after.raceNumber &&
          row.playerId === after.playerId,
        {
          tableNumber: after.tableNumber,
          position: after.position,
          updatedBy: after.updatedBy,
          updatedAt: after.updatedAt,
        },
      )
    })
    logChanges(deps, [
      ...added.map((result) => logEntry(actorId, timestamp, result, '')),
      ...changed.map(({ before, after }) => logEntry(actorId, timestamp, after, String(before.position))),
    ])
    clearPositionValidations(
      deps,
      changed.map(({ after }) => after),
    )
  })
