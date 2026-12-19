import type { Validation } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const validationsTable = defineTable<Validation>('Validations', {
  championshipId: 'text',
  raceNumber: 'int',
  playerId: 'text',
  kind: 'text',
  validatorId: 'text',
  validatedAt: 'timestamp',
})
