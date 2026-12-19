import type { LiveChampionship, PublicCard } from '@shared/api/contract'
import { sameCardSelection, validateCardSelection } from '@shared/domain/cards'

export type CardDraft = Readonly<Record<string, readonly string[]>>

export const savedCardIds = (
  live: LiveChampionship,
  raceNumber: number,
  playerId: string,
): readonly string[] =>
  live.cards.find((entry) => entry.raceNumber === raceNumber && entry.playerId === playerId)?.cardIds ?? []

export const cardDraftFor = (
  live: LiveChampionship,
  raceNumber: number,
  playerIds: readonly string[],
): CardDraft =>
  Object.fromEntries(playerIds.map((playerId) => [playerId, savedCardIds(live, raceNumber, playerId)]))

export const toggleCard = (selected: readonly string[], cardId: string): readonly string[] =>
  selected.includes(cardId) ? selected.filter((id) => id !== cardId) : [...selected, cardId]

const asCatalog = (catalog: readonly PublicCard[]) => catalog.map((card) => ({ ...card, active: true }))

export const canSelectCard = (
  selected: readonly string[],
  cardId: string,
  catalog: readonly PublicCard[],
): boolean => selected.includes(cardId) || validateCardSelection([...selected, cardId], asCatalog(catalog)).ok

export const changedCardPlayers = (
  draft: CardDraft,
  live: LiveChampionship,
  raceNumber: number,
): readonly string[] =>
  Object.entries(draft)
    .filter(([playerId, cardIds]) => !sameCardSelection(cardIds, savedCardIds(live, raceNumber, playerId)))
    .map(([playerId]) => playerId)
