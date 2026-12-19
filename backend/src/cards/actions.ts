import { validateCardSelection, type CardSelectionError } from '@shared/domain/cards'
import { fail } from '@shared/api/contract'
import { invalidateHome } from '../competition/homeCache'
import { asSession, readString } from '../http/handler'
import { readInteger, readStringArray } from '../http/input'
import { findPlayerByEmail } from '../identity/service'
import { requireEditable } from '../live/guards'
import { liveResponse } from '../live/response'
import { loadSeats } from '../seating/service'
import { listCatalog, saveCards } from './service'

const selectionMessage = (error: CardSelectionError): string => {
  switch (error.reason) {
    case 'unknown_card':
      return `Carta desconocida: ${error.cardId}`
    case 'inactive_card':
      return `Carta no disponible: ${error.cardId}`
    case 'duplicate_card':
      return `Carta repetida: ${error.cardId}`
    case 'too_many_upgrades':
      return 'Un jugador puede guardar como máximo 3 cartas de mejora'
  }
}

export const saveRaceCards = asSession<'saveRaceCards'>((deps, caller, payload) => {
  const raceNumber = readInteger(payload, 'raceNumber')
  const playerId = readString(payload, 'playerId')
  const cardIds = readStringArray(payload, 'cardIds')
  if (raceNumber === null || playerId === null || cardIds === null) {
    return fail('INVALID_INPUT', 'Faltan la carrera, el jugador o las cartas')
  }
  const guard = requireEditable(deps, readString(payload, 'championshipId'), caller.isAdmin)
  if (!guard.ok) return guard.response
  const { championshipId, raceCount } = guard.championship
  if (raceNumber < 1 || raceNumber > raceCount) {
    return fail('INVALID_INPUT', `La carrera debe estar entre 1 y ${raceCount}`)
  }
  const author = findPlayerByEmail(deps, caller.email)
  if (author === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  const seats = loadSeats(deps, championshipId)
  const subjectSeat = seats.find((seat) => seat.playerId === playerId)
  if (subjectSeat === undefined) return fail('NOT_FOUND', 'El jugador no está inscrito')
  const authorSeat = seats.find((seat) => seat.playerId === author.playerId)
  const sameTable =
    subjectSeat.tableNumber !== null && authorSeat?.tableNumber === subjectSeat.tableNumber
  if (!caller.isAdmin && !sameTable) {
    return fail('FORBIDDEN', 'Solo los jugadores de su mesa pueden guardar sus cartas')
  }
  if (subjectSeat.tableNumber === null) return fail('CONFLICT', 'El jugador no está sentado en una mesa')
  const valid = validateCardSelection(cardIds, listCatalog(deps))
  if (!valid.ok) return fail('INVALID_INPUT', selectionMessage(valid.error))
  saveCards(deps, { championshipId, raceNumber, playerId }, valid.value, author.playerId)
  invalidateHome(deps, championshipId)
  return liveResponse(deps, championshipId)
})
