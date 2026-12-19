import type { RaceResult } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const resultsTable = defineTable<RaceResult>('Results', {
  championshipId: 'text',
  raceNumber: 'int',
  playerId: 'text',
  tableNumber: 'int',
  position: 'int',
  updatedBy: 'text',
  updatedAt: 'timestamp',
})
