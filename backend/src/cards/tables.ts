import type { Card, PlayerCard } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const cardsTable = defineTable<Card>('Cards', {
  cardId: 'text',
  type: 'text',
  name: 'text',
  active: 'bool',
})

export const playerCardsTable = defineTable<PlayerCard>('PlayerCards', {
  championshipId: 'text',
  raceNumber: 'int',
  playerId: 'text',
  cardId: 'text',
  updatedBy: 'text',
  updatedAt: 'timestamp',
})
