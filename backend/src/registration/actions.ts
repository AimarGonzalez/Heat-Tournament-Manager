import { fail, ok } from '@shared/api/contract'
import { invalidate } from '../cache/cache'
import { HOME_CACHE_KEY } from '../competition/actions'
import { findChampionship } from '../competition/service'
import { asSession, readString } from '../http/handler'
import { findPlayerByEmail } from '../identity/service'
import { canRegister } from './rules'
import { getRegistration, registerPlayer } from './service'

export const register = asSession<'register'>((deps, caller, payload) => {
  const championshipId = readString(payload, 'championshipId')
  if (championshipId === null) return fail('INVALID_INPUT', 'championshipId is required')
  const championship = findChampionship(deps, championshipId)
  if (championship === null) return fail('NOT_FOUND', 'Championship not found')
  const player = findPlayerByEmail(deps, caller.email)
  if (player === null) return fail('NOT_FOUND', 'Player not found')
  const allowed = canRegister(championship)
  if (!allowed.ok) return fail('CONFLICT', allowed.message)
  const result = registerPlayer(deps, championshipId, player.playerId)
  if (!result.alreadyRegistered) invalidate(deps.cache, [HOME_CACHE_KEY])
  return ok(result)
})

export const getMyRegistration = asSession<'getMyRegistration'>((deps, caller, payload) => {
  const championshipId = readString(payload, 'championshipId')
  if (championshipId === null) return fail('INVALID_INPUT', 'championshipId is required')
  if (findChampionship(deps, championshipId) === null) {
    return fail('NOT_FOUND', 'Championship not found')
  }
  const player = findPlayerByEmail(deps, caller.email)
  const registration =
    player === null ? null : getRegistration(deps, championshipId, player.playerId)
  return ok({ registered: registration !== null, paid: registration?.paid ?? null })
})
