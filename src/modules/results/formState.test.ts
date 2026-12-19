import { draftFromResults, entriesFromDraft, lastSave } from './formState'

const result = (playerId: string, position: number, updatedAt: string) => ({
  playerId,
  position,
  updatedAt,
})

describe('results form helpers', () => {
  it('round-trips saved results into entries', () => {
    const draft = draftFromResults([result('P1', 2, 'a'), result('P2', 1, 'b')])

    expect(entriesFromDraft(draft)).toEqual([
      { playerId: 'P1', position: 2 },
      { playerId: 'P2', position: 1 },
    ])
  })

  it('leaves out players without a position', () => {
    expect(entriesFromDraft({ P1: '', P2: '3' })).toEqual([{ playerId: 'P2', position: 3 }])
  })

  it('finds the most recent save', () => {
    expect(lastSave([result('P1', 1, '2030-01-01'), result('P2', 2, '2030-01-02')])?.playerId).toBe('P2')
    expect(lastSave([])).toBeNull()
  })
})
