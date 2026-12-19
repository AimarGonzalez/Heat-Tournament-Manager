import { clearValidationsOnEdit } from '@shared/domain/validation'
import type { Deps } from '../deps'
import { validationsTable } from './tables'

export type EditedPosition = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
}

export const clearPositionValidations = (
  deps: Pick<Deps, 'store'>,
  edited: readonly EditedPosition[],
): number =>
  edited.reduce(
    (removed, edit) =>
      removed +
      deps.store.remove(
        validationsTable,
        (row) => clearValidationsOnEdit([row], { ...edit, kind: 'position' }).length === 0,
      ),
    0,
  )
