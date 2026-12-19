import type { Admin, Player } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const playersTable = defineTable<Player>('Players', {
  playerId: 'text',
  email: 'text',
  name: 'text',
  alias: 'text',
  category: 'nullableInt',
  avatarUrl: 'text',
  createdAt: 'timestamp',
})

export const adminsTable = defineTable<Admin>('Admins', { email: 'text', name: 'text' })
