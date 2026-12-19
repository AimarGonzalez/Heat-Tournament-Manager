import type { Result } from './tables'
import type { Card, PlayerCard } from './types'

export const MAX_UPGRADE_CARDS = 3

export type CardSelectionError = {
  readonly reason: 'unknown_card' | 'inactive_card' | 'duplicate_card' | 'too_many_upgrades'
  readonly cardId: string | null
}

export const validateCardSelection = (
  cardIds: readonly string[],
  catalog: readonly Card[],
): Result<readonly string[], CardSelectionError> => {
  const seen = new Set<string>()
  const problem = cardIds.reduce<CardSelectionError | null>((found, cardId) => {
    if (found !== null) return found
    const card = catalog.find((c) => c.cardId === cardId)
    if (card === undefined) return { reason: 'unknown_card', cardId }
    if (!card.active) return { reason: 'inactive_card', cardId }
    if (seen.has(cardId)) return { reason: 'duplicate_card', cardId }
    seen.add(cardId)
    return null
  }, null)
  if (problem !== null) return { ok: false, error: problem }
  const upgrades = cardIds.filter((id) => catalog.find((c) => c.cardId === id)?.type === 'upgrade')
  return upgrades.length > MAX_UPGRADE_CARDS
    ? { ok: false, error: { reason: 'too_many_upgrades', cardId: null } }
    : { ok: true, value: cardIds }
}

export const sameCardSelection = (a: readonly string[], b: readonly string[]): boolean => {
  const left = [...new Set(a)].sort()
  const right = [...new Set(b)].sort()
  return left.length === right.length && left.every((id, i) => id === right[i])
}

export type PlayerCardSet = {
  readonly raceNumber: number
  readonly playerId: string
  readonly cardIds: readonly string[]
}

// One entry per race and player that has card rows, ordered by race then player.
export const cardSets = (rows: readonly Pick<PlayerCard, 'raceNumber' | 'playerId' | 'cardId'>[]): readonly PlayerCardSet[] => {
  const keys = [...new Set(rows.map((r) => `${r.raceNumber}|${r.playerId}`))]
  return keys
    .map((key) => {
      const [race = '', playerId = ''] = key.split('|')
      return {
        raceNumber: Number(race),
        playerId,
        cardIds: rows
          .filter((r) => r.raceNumber === Number(race) && r.playerId === playerId)
          .map((r) => r.cardId),
      }
    })
    .sort((a, b) => a.raceNumber - b.raceNumber || a.playerId.localeCompare(b.playerId))
}

// The cards each player kept in the latest race that has cards for them (PUB-08).
export const currentCardSets = (
  rows: readonly Pick<PlayerCard, 'raceNumber' | 'playerId' | 'cardId'>[],
): readonly PlayerCardSet[] => {
  const sets = cardSets(rows)
  return sets
    .filter((set) => !sets.some((other) => other.playerId === set.playerId && other.raceNumber > set.raceNumber))
    .sort((a, b) => a.playerId.localeCompare(b.playerId))
}
