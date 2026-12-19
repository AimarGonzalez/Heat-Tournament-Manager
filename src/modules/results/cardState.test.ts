import type { LiveChampionship, PublicCard } from '@shared/api/contract'
import { canSelectCard, cardDraftFor, changedCardPlayers, toggleCard } from './cardState'

const catalog: readonly PublicCard[] = [
  { cardId: 'U1', type: 'upgrade', name: 'U1' },
  { cardId: 'U2', type: 'upgrade', name: 'U2' },
  { cardId: 'U3', type: 'upgrade', name: 'U3' },
  { cardId: 'U4', type: 'upgrade', name: 'U4' },
  { cardId: 'S1', type: 'sponsor', name: 'S1' },
]

const live = {
  cards: [{ raceNumber: 1, playerId: 'A', cardIds: ['U1', 'S1'] }],
} as unknown as LiveChampionship

describe('card selection state', () => {
  it('starts from the saved cards of the race', () => {
    expect(cardDraftFor(live, 1, ['A', 'B'])).toEqual({ A: ['U1', 'S1'], B: [] })
  })

  it('toggles a card on and off without mutating the selection', () => {
    const selected = ['U1'] as const

    expect(toggleCard(selected, 'U2')).toEqual(['U1', 'U2'])
    expect(toggleCard(selected, 'U1')).toEqual([])
    expect(selected).toEqual(['U1'])
  })

  it('blocks a fourth upgrade card but still allows sponsors and unselecting', () => {
    const full = ['U1', 'U2', 'U3']

    expect(canSelectCard(full, 'U4', catalog)).toBe(false)
    expect(canSelectCard(full, 'S1', catalog)).toBe(true)
    expect(canSelectCard(full, 'U2', catalog)).toBe(true)
  })

  it('lists only the players whose cards differ from the saved ones', () => {
    expect(changedCardPlayers({ A: ['S1', 'U1'], B: ['U2'] }, live, 1)).toEqual(['B'])
  })
})
