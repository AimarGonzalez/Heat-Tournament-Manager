import { sameCardSelection } from '@shared/domain/cards'
import type { Card, PlayerCard } from '@shared/domain/types'
import { logChange } from '../audit/service'
import type { Deps } from '../deps'
import { clearValidations } from '../validation/service'
import { cardsTable, playerCardsTable } from './tables'

export const listCatalog = (deps: Pick<Deps, 'store'>): readonly Card[] =>
  deps.store.readAll(cardsTable)

export const listPlayerCards = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
): readonly PlayerCard[] =>
  deps.store.readAll(playerCardsTable).filter((row) => row.championshipId === championshipId)

export type CardsKey = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
}

const sameKey = (row: CardsKey, key: CardsKey): boolean =>
  row.championshipId === key.championshipId &&
  row.raceNumber === key.raceNumber &&
  row.playerId === key.playerId

export const cardIdsOf = (rows: readonly PlayerCard[], key: CardsKey): readonly string[] =>
  rows.filter((row) => sameKey(row, key)).map((row) => row.cardId)

const joined = (ids: readonly string[]): string => [...ids].sort().join(',')

// Replaces the rows of that race and player only; returns whether anything changed.
export const saveCards = (
  deps: Pick<Deps, 'store' | 'clock'>,
  key: CardsKey,
  cardIds: readonly string[],
  actorId: string,
): boolean =>
  deps.store.withLock(() => {
    const before = cardIdsOf(listPlayerCards(deps, key.championshipId), key)
    if (sameCardSelection(before, cardIds)) return false
    const updatedAt = deps.clock().toISOString()
    deps.store.remove(playerCardsTable, (row) => sameKey(row, key))
    cardIds.forEach((cardId) =>
      deps.store.append(playerCardsTable, { ...key, cardId, updatedBy: actorId, updatedAt }),
    )
    logChange(
      deps,
      actorId,
      'Cards',
      `${key.championshipId}|${key.raceNumber}|${key.playerId}`,
      joined(before),
      joined(cardIds),
    )
    clearValidations(deps, [key], 'cards')
    return true
  })
