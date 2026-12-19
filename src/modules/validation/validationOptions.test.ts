import type { LiveChampionship } from '@shared/api/contract'
import { canOfferValidation } from './validationOptions'

const player = (playerId: string) => ({ playerId, name: playerId, alias: '', displayName: playerId, avatarUrl: '' })

const live = {
  tables: [
    { tableNumber: 1, players: [player('A'), player('B'), player('C')] },
    { tableNumber: 2, players: [player('D')] },
  ],
} as unknown as LiveChampionship

const subject = { playerId: 'A', tableNumber: 1, enteredById: 'A', validatorIds: [] as readonly string[] }

describe('canOfferValidation', () => {
  it('offers it to a table-mate who is not the subject', () => {
    expect(canOfferValidation(live, 'B', subject)).toBe(true)
  })

  it('does not offer it to the subject', () => {
    expect(canOfferValidation(live, 'A', subject)).toBe(false)
  })

  it('does not offer it to a player of another table', () => {
    expect(canOfferValidation(live, 'D', subject)).toBe(false)
  })

  it('does not offer it to someone who is not seated', () => {
    expect(canOfferValidation(live, 'Z', subject)).toBe(false)
  })

  it('does not offer it again to someone who already validated', () => {
    expect(canOfferValidation(live, 'B', { ...subject, validatorIds: ['B'] })).toBe(false)
  })

  it('does not offer it to the player who entered the data', () => {
    expect(canOfferValidation(live, 'B', { ...subject, enteredById: 'B' })).toBe(false)
  })
})
