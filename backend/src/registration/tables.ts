import type { Registration } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const registrationsTable = defineTable<Registration>('Registrations', {
  championshipId: 'text',
  playerId: 'text',
  registeredAt: 'timestamp',
  source: 'text',
  paid: 'bool',
  paidAt: 'nullableTimestamp',
})
