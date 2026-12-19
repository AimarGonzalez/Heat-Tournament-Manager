import { fail } from '@shared/api/contract'
import { canValidate } from '@shared/domain/validation'
import type { ValidationKind } from '@shared/domain/types'
import { invalidateHome } from '../competition/homeCache'
import { asSession, readString } from '../http/handler'
import { readInteger } from '../http/input'
import { cardIdsOf, listPlayerCards } from '../cards/service'
import { findPlayerByEmail } from '../identity/service'
import { requireInProgress } from '../live/guards'
import { liveResponse } from '../live/response'
import { listResults } from '../results/service'
import { loadSeats } from '../seating/service'
import { cannotValidateMessage } from './rules'
import { addValidation, listValidations } from './service'

const readKind = (payload: unknown): ValidationKind | null => {
  const kind = readString(payload, 'kind')
  return kind === 'position' || kind === 'cards' ? kind : null
}

export const validate = asSession<'validate'>((deps, caller, payload) => {
  const raceNumber = readInteger(payload, 'raceNumber')
  const playerId = readString(payload, 'playerId')
  const kind = readKind(payload)
  if (raceNumber === null || playerId === null || kind === null) {
    return fail('INVALID_INPUT', 'Faltan la carrera, el jugador o el tipo de dato')
  }
  const guard = requireInProgress(deps, readString(payload, 'championshipId'))
  if (!guard.ok) return guard.response
  const { championshipId, raceCount } = guard.championship
  if (raceNumber < 1 || raceNumber > raceCount) {
    return fail('INVALID_INPUT', `La carrera debe estar entre 1 y ${raceCount}`)
  }
  const validator = findPlayerByEmail(deps, caller.email)
  if (validator === null) return fail('NOT_FOUND', 'Jugador no encontrado')

  const rejection = deps.store.withLock(() => {
    const results = listResults(deps, championshipId).filter((r) => r.raceNumber === raceNumber)
    const seats = loadSeats(deps, championshipId)
    const seatTable = (id: string): number | null =>
      seats.find((s) => s.playerId === id)?.tableNumber ?? null
    const tableInRace = (id: string): number | null =>
      results.find((r) => r.playerId === id)?.tableNumber ?? seatTable(id)

    const subjectResult = results.find((r) => r.playerId === playerId)
    const cardRows = listPlayerCards(deps, championshipId).filter(
      (row) => row.raceNumber === raceNumber && row.playerId === playerId,
    )
    const enteredBy = kind === 'position' ? subjectResult?.updatedBy : cardRows[0]?.updatedBy
    const hasData =
      kind === 'position'
        ? subjectResult !== undefined
        : cardIdsOf(cardRows, { championshipId, raceNumber, playerId }).length > 0
    if (!hasData || enteredBy === undefined) {
      return fail('NOT_FOUND', kind === 'position' ? 'No hay posición que validar' : 'No hay cartas que validar')
    }

    const existing = listValidations(deps, championshipId).filter(
      (v) => v.raceNumber === raceNumber && v.playerId === playerId && v.kind === kind,
    )
    const allowed = canValidate({
      validatorId: validator.playerId,
      validatorTableNumber: tableInRace(validator.playerId),
      subject: {
        playerId,
        tableNumber: kind === 'position' ? (subjectResult?.tableNumber ?? null) : tableInRace(playerId),
        enteredBy,
      },
      existing,
    })
    if (!allowed.allowed) return fail('FORBIDDEN', cannotValidateMessage(allowed.reason))
    addValidation(deps, { championshipId, raceNumber, playerId, kind, validatorId: validator.playerId })
    return null
  })
  if (rejection !== null) return rejection
  invalidateHome(deps)
  return liveResponse(deps, championshipId)
})
