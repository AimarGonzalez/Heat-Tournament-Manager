import type { ChangeLogEntry } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const changeLogTable = defineTable<ChangeLogEntry>('ChangeLog', {
  timestamp: 'timestamp',
  actorId: 'text',
  entity: 'text',
  entityKey: 'text',
  oldValue: 'text',
  newValue: 'text',
})
