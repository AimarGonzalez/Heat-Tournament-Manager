import { clearValidationsOnEdit } from '@shared/domain/validation'
import type { Validation, ValidationKind } from '@shared/domain/types'
import { logChange } from '../audit/service'
import type { Deps } from '../deps'
import { validationsTable } from './tables'

export type EditedData = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
}

export const listValidations = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
): readonly Validation[] =>
  deps.store.readAll(validationsTable).filter((v) => v.championshipId === championshipId)

export const clearValidations = (
  deps: Pick<Deps, 'store'>,
  edited: readonly EditedData[],
  kind: ValidationKind,
): number =>
  edited.reduce(
    (removed, edit) =>
      removed +
      deps.store.remove(
        validationsTable,
        (row) => clearValidationsOnEdit([row], { ...edit, kind }).length === 0,
      ),
    0,
  )

export type EditedPosition = EditedData

export const clearPositionValidations = (
  deps: Pick<Deps, 'store'>,
  edited: readonly EditedPosition[],
): number => clearValidations(deps, edited, 'position')

export const addValidation = (
  deps: Pick<Deps, 'store' | 'clock'>,
  validation: Omit<Validation, 'validatedAt'>,
): void => {
  deps.store.append(validationsTable, { ...validation, validatedAt: deps.clock().toISOString() })
  logChange(
    deps,
    validation.validatorId,
    'Validation',
    `${validation.championshipId}|${validation.raceNumber}|${validation.playerId}|${validation.kind}`,
    '',
    validation.validatorId,
  )
}
