import type { TableAssignment } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const tableAssignmentsTable = defineTable<TableAssignment>('TableAssignments', {
  championshipId: 'text',
  playerId: 'text',
  tableNumber: 'nullableInt',
})
