import { fail, ok } from '@shared/api/contract'
import { invalidateHome } from '../competition/homeCache'
import { findLiveChampionship } from '../competition/service'
import { asSession } from '../http/handler'
import { readBoolean, readInteger } from '../http/input'
import { createDebugChampionship } from './service'

export const MAX_DEBUG_PLAYERS = 100

export const generateDebugChampionship = asSession<'generateDebugChampionship'>(
  (deps, caller, payload) => {
    if (deps.config.environment !== 'test' || !caller.isAdmin) {
      return fail('FORBIDDEN', 'Debug mode is only available to admins in the test environment')
    }
    const playerCount = readInteger(payload, 'playerCount')
    const fillResults = readBoolean(payload, 'fillResults')
    if (playerCount === null || playerCount < 1 || playerCount > MAX_DEBUG_PLAYERS) {
      return fail('INVALID_INPUT', `playerCount must be an integer between 1 and ${MAX_DEBUG_PLAYERS}`)
    }
    if (fillResults === null) return fail('INVALID_INPUT', 'fillResults must be a boolean')
    if (fillResults && findLiveChampionship(deps) !== null) {
      return fail('CONFLICT', 'Another championship is already in progress')
    }
    const championshipId = createDebugChampionship(deps, playerCount, fillResults)
    invalidateHome(deps)
    return ok({ championshipId })
  },
)
