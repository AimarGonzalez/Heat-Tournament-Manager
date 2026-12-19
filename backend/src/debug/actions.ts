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
      return fail('FORBIDDEN', 'El modo debug solo está disponible para administradores en el entorno de pruebas')
    }
    const playerCount = readInteger(payload, 'playerCount')
    const fillResults = readBoolean(payload, 'fillResults')
    if (playerCount === null || playerCount < 1 || playerCount > MAX_DEBUG_PLAYERS) {
      return fail('INVALID_INPUT', `El número de jugadores debe estar entre 1 y ${MAX_DEBUG_PLAYERS}`)
    }
    if (fillResults === null) return fail('INVALID_INPUT', 'Valor de resultados no válido')
    if (fillResults && findLiveChampionship(deps) !== null) {
      return fail('CONFLICT', 'Ya hay otro campeonato en curso')
    }
    const championshipId = createDebugChampionship(deps, playerCount, fillResults)
    invalidateHome(deps)
    return ok({ championshipId })
  },
)
