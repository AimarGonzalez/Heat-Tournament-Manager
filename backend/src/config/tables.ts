import type { Category, PointsRow } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const categoriesTable = defineTable<Category>('Categories', { category: 'int', name: 'text' })

export const pointsRowsTable = defineTable<PointsRow>('Points', { position: 'int', points: 'int' })
