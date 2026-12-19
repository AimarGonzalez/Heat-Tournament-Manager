import type { Category, PointsRow } from '@shared/domain/types'
import type { Deps } from '../deps'
import { categoriesTable, pointsRowsTable } from './tables'

export const listCategories = (deps: Pick<Deps, 'store'>): readonly Category[] =>
  deps.store.readAll(categoriesTable)

export const listPoints = (deps: Pick<Deps, 'store'>): readonly PointsRow[] =>
  deps.store.readAll(pointsRowsTable)
