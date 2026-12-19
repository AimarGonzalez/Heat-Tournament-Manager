import { describePending } from './pending'

const names = new Map([
  ['A', 'Ana'],
  ['B', 'Beto'],
])

describe('describePending', () => {
  it('orders by race and uses display names', () => {
    const entries = [
      { raceNumber: 2, playerId: 'A' },
      { raceNumber: 1, playerId: 'B' },
    ]

    expect(describePending(entries, names)).toEqual(['Carrera 1 · Beto', 'Carrera 2 · Ana'])
  })

  it('falls back to the id of an unknown player and does not mutate the input', () => {
    const entries = [{ raceNumber: 1, playerId: 'Z' }] as const

    expect(describePending(entries, names)).toEqual(['Carrera 1 · Z'])
    expect(entries).toHaveLength(1)
  })

  it('returns nothing when nothing is pending', () => {
    expect(describePending([], names)).toEqual([])
  })
})
