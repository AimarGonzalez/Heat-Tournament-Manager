import { fail } from '@shared/api/contract'
import type { RaceResult } from '@shared/domain/types'
import { invalidateHome } from '../competition/homeCache'
import { asSession, readString } from '../http/handler'
import { readEntries, readInteger } from '../http/input'
import { findPlayerByEmail } from '../identity/service'
import { requireInProgress } from '../live/guards'
import { liveResponse } from '../live/response'
import { tablePlayerIds } from '../seating/rules'
import { loadSeats } from '../seating/service'
import { validatePositions } from './rules'
import { saveResults } from './service'

export const saveRaceResults = asSession<'saveRaceResults'>((deps, caller, payload) => {
  const raceNumber = readInteger(payload, 'raceNumber')
  const tableNumber = readInteger(payload, 'tableNumber')
  const entries = readEntries(payload, 'positions')
  if (raceNumber === null || tableNumber === null || entries === null) {
    return fail('INVALID_INPUT', 'raceNumber, tableNumber and positions are required')
  }
  const guard = requireInProgress(deps, readString(payload, 'championshipId'))
  if (!guard.ok) return guard.response
  const { championshipId, raceCount, tableCount } = guard.championship
  if (raceNumber < 1 || raceNumber > raceCount) {
    return fail('INVALID_INPUT', `raceNumber must be between 1 and ${raceCount}`)
  }
  if (tableNumber < 1 || tableNumber > tableCount) {
    return fail('INVALID_INPUT', `tableNumber must be between 1 and ${tableCount}`)
  }
  const author = findPlayerByEmail(deps, caller.email)
  if (author === null) return fail('NOT_FOUND', 'Player not found')
  const seats = loadSeats(deps, championshipId)
  const tablePlayers = tablePlayerIds(seats, tableNumber)
  const seatedHere = tablePlayers.includes(author.playerId)
  if (!caller.isAdmin && !seatedHere) {
    return fail('FORBIDDEN', 'Only players seated at that table can save its results')
  }
  const valid = validatePositions(entries, tablePlayers)
  if (!valid.ok) return fail('INVALID_INPUT', valid.error)
  const updatedAt = deps.clock().toISOString()
  const incoming: readonly RaceResult[] = valid.value.map((entry) => ({
    championshipId,
    raceNumber,
    playerId: entry.playerId,
    tableNumber,
    position: entry.position,
    updatedBy: author.playerId,
    updatedAt,
  }))
  saveResults(deps, championshipId, incoming, author.playerId)
  invalidateHome(deps)
  return liveResponse(deps, championshipId)
})
