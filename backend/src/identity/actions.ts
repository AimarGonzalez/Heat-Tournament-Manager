import { fail, ok } from '@shared/api/contract'
import { MAX_ALIAS_LENGTH, validateAlias } from '@shared/domain/alias'
import { invalidateHome } from '../competition/homeCache'
import { listCategories } from '../config/service'
import { asSession, readString } from '../http/handler'
import { readNullableInteger } from '../http/input'
import { toPrivatePlayer } from '../privacy/projections'
import { ensurePlayer, findPlayerByEmail, findPlayerById, setAlias, setCategory } from './service'

export const getSession = asSession<'getSession'>((deps, caller) => {
  const { player, created } = ensurePlayer(deps, caller)
  if (created) invalidateHome(deps)
  return ok({
    player: toPrivatePlayer(player),
    isAdmin: caller.isAdmin,
    environment: deps.config.environment,
  })
})

export const updateProfile = asSession<'updateProfile'>((deps, caller, payload) => {
  const raw = (payload as { alias?: unknown } | null)?.alias
  if (typeof raw !== 'string') return fail('INVALID_INPUT', 'El alias no es válido')
  const alias = validateAlias(raw)
  if (!alias.ok) {
    return fail('INVALID_INPUT', `El alias no puede superar ${MAX_ALIAS_LENGTH} caracteres`)
  }
  const own = findPlayerByEmail(deps, caller.email)
  if (own === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  const updated = setAlias(deps, own.playerId, alias.value)
  if (updated === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  invalidateHome(deps)
  return ok({ player: toPrivatePlayer(updated) })
})

export const setPlayerCategory = asSession<'setPlayerCategory'>((deps, _caller, payload) => {
  const playerId = readString(payload, 'playerId')
  const category = readNullableInteger(payload, 'category')
  if (playerId === null) return fail('INVALID_INPUT', 'Falta el jugador')
  if (!category.ok) return fail('INVALID_INPUT', 'La categoría no es válida')
  if (category.value !== null && !listCategories(deps).some((c) => c.category === category.value)) {
    return fail('INVALID_INPUT', 'La categoría no existe')
  }
  if (findPlayerById(deps, playerId) === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  const updated = setCategory(deps, playerId, category.value)
  if (updated === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  invalidateHome(deps)
  return ok({ player: toPrivatePlayer(updated) })
})
