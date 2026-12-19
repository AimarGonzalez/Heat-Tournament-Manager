import { describe, expect, it } from 'vitest'
import type { ClosingStatus } from '@shared/api/contract'
import { decideClose } from './closing'

const complete: ClosingStatus = { missingResults: [], unvalidatedPositions: [], participantCanClose: true }
const incomplete: ClosingStatus = {
  missingResults: [{ raceNumber: 1, playerId: 'P1' }],
  unvalidatedPositions: [],
  participantCanClose: false,
}

describe('decideClose', () => {
  it('lets anyone close a complete championship without forcing', () => {
    expect(decideClose({ isAdmin: false, force: false, closing: complete })).toEqual({ ok: true, value: { forced: false } })
    expect(decideClose({ isAdmin: true, force: true, closing: complete })).toEqual({ ok: true, value: { forced: false } })
  })

  it('forbids a participant on an incomplete championship, even with force', () => {
    const result = decideClose({ isAdmin: false, force: true, closing: incomplete })
    expect(result).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } })
  })

  it('answers CONFLICT to an admin without force', () => {
    expect(decideClose({ isAdmin: true, force: false, closing: incomplete })).toMatchObject({
      ok: false,
      error: { code: 'CONFLICT', message: expect.stringContaining('resultados pendientes: 1') },
    })
  })

  it('lets an admin force an incomplete close', () => {
    expect(decideClose({ isAdmin: true, force: true, closing: incomplete })).toEqual({ ok: true, value: { forced: true } })
  })
})
