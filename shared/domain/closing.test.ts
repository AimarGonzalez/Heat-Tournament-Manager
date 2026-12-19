import { describe, expect, it } from 'vitest'
import { evaluateClosing, type ClosingInput } from './closing'

const assignments = [
  { playerId: 'p1', tableNumber: 1 },
  { playerId: 'p2', tableNumber: 1 },
  { playerId: 'p3', tableNumber: null },
]

const position = (raceNumber: number, playerId: string) => ({ raceNumber, playerId })
const validation = (raceNumber: number, playerId: string, validatorId: string, kind: 'position' | 'cards' = 'position') => ({
  raceNumber,
  playerId,
  kind,
  validatorId,
})

const completeInput = (): ClosingInput => ({
  raceCount: 1,
  assignments,
  results: [position(1, 'p1'), position(1, 'p2')],
  validations: [
    validation(1, 'p1', 'p2'),
    validation(1, 'p1', 'p9'),
    validation(1, 'p2', 'p1'),
    validation(1, 'p2', 'p9'),
  ],
})

describe('evaluateClosing', () => {
  it('lets a participant close when everything is complete and validated', () => {
    expect(evaluateClosing(completeInput())).toEqual({
      missingResults: [],
      unvalidatedPositions: [],
      participantCanClose: true,
      adminMustForce: false,
    })
  })

  it('lists missing results per race and seated player', () => {
    const result = evaluateClosing({ ...completeInput(), raceCount: 2 })

    expect(result.missingResults).toEqual([position(2, 'p1'), position(2, 'p2')])
    expect(result.participantCanClose).toBe(false)
    expect(result.adminMustForce).toBe(true)
  })

  it('ignores bench players', () => {
    const result = evaluateClosing(completeInput())

    expect(result.missingResults.some((m) => m.playerId === 'p3')).toBe(false)
  })

  it('lists positions with fewer than two validations', () => {
    const input = { ...completeInput(), validations: [validation(1, 'p1', 'p2'), validation(1, 'p1', 'p9'), validation(1, 'p2', 'p1')] }

    const result = evaluateClosing(input)

    expect(result.unvalidatedPositions).toEqual([position(1, 'p2')])
    expect(result.participantCanClose).toBe(false)
  })

  it('does not count a repeated validator twice', () => {
    const input = { ...completeInput(), validations: [validation(1, 'p1', 'p2'), validation(1, 'p1', 'p2')] }

    expect(evaluateClosing(input).unvalidatedPositions).toContainEqual(position(1, 'p1'))
  })

  it('does not let card validations count for positions', () => {
    const input = {
      ...completeInput(),
      validations: [validation(1, 'p1', 'p2', 'cards'), validation(1, 'p1', 'p9', 'cards')],
    }

    expect(evaluateClosing(input).unvalidatedPositions).toContainEqual(position(1, 'p1'))
  })

  it('does not block on card validations being absent', () => {
    expect(evaluateClosing(completeInput()).participantCanClose).toBe(true)
  })

  it('reports a missing result only as missing, not as unvalidated', () => {
    const input = { ...completeInput(), results: [position(1, 'p1')], validations: [validation(1, 'p1', 'p2'), validation(1, 'p1', 'p9')] }

    const result = evaluateClosing(input)

    expect(result.missingResults).toEqual([position(1, 'p2')])
    expect(result.unvalidatedPositions).toEqual([])
  })

  it('allows a participant to close when there are no races to evaluate', () => {
    const result = evaluateClosing({ raceCount: 0, assignments, results: [], validations: [] })

    expect(result.participantCanClose).toBe(true)
  })

  it('handles a championship with no seated players', () => {
    const result = evaluateClosing({ raceCount: 3, assignments: [], results: [], validations: [] })

    expect(result.participantCanClose).toBe(true)
  })
})
