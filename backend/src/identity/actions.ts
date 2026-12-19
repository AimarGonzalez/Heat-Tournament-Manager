import { fail, ok, type ApiResponse, type PrivatePlayer } from '@shared/api/contract'
import type { Player } from '@shared/domain/types'
import type { Deps } from '../deps'
import { logChange } from '../audit/service'
import { avatarFileName, avatarFilePrefix, validateAvatarUpload } from '../avatar/rules'
import { MISSING_FOLDER_MESSAGE } from '../avatar/store'
import { MAX_ALIAS_LENGTH, validateAlias } from '@shared/domain/alias'
import { invalidateHome } from '../competition/homeCache'
import { listCategories } from '../config/service'
import { asSession, readString } from '../http/handler'
import { readNullableInteger } from '../http/input'
import { toPrivatePlayer } from '../privacy/projections'
import {
  ensurePlayer,
  findPlayerByEmail,
  findPlayerById,
  setAlias,
  setAvatarUrl,
  setCategory,
} from './service'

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

const avatarFailure = (deps: Deps, error: unknown) => {
  deps.logError(error)
  const message =
    error instanceof Error && error.message === MISSING_FOLDER_MESSAGE
      ? MISSING_FOLDER_MESSAGE
      : 'No se pudo guardar la imagen'
  return fail('INTERNAL', message)
}

const applyAvatar = (
  deps: Deps,
  player: Player,
  avatarUrl: string,
): ApiResponse<{ readonly player: PrivatePlayer }> => {
  const updated = setAvatarUrl(deps, player.playerId, avatarUrl)
  if (updated === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  logChange(deps, player.playerId, 'Players.avatarUrl', player.playerId, player.avatarUrl, avatarUrl)
  invalidateHome(deps)
  return ok({ player: toPrivatePlayer(updated) })
}

const cleanUpOldAvatars = (deps: Deps, playerId: string, exceptId?: string): void => {
  try {
    deps.avatarStore.removeAll(avatarFilePrefix(playerId), exceptId)
  } catch (error) {
    deps.logError(error)
  }
}

export const uploadAvatar = asSession<'uploadAvatar'>((deps, caller, payload) => {
  const body = (typeof payload === 'object' && payload !== null ? payload : {}) as Record<string, unknown>
  const upload = validateAvatarUpload(body.mimeType, body.dataBase64)
  if (!upload.ok) return fail('INVALID_INPUT', upload.message)
  const own = findPlayerByEmail(deps, caller.email)
  if (own === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  const { mimeType, dataBase64 } = upload.value
  try {
    const saved = deps.avatarStore.save(avatarFileName(own.playerId, mimeType), mimeType, dataBase64)
    const response = applyAvatar(deps, own, saved.url)
    if (response.ok) cleanUpOldAvatars(deps, own.playerId, saved.id)
    return response
  } catch (error) {
    return avatarFailure(deps, error)
  }
})

export const removeAvatar = asSession<'removeAvatar'>((deps, caller) => {
  const own = findPlayerByEmail(deps, caller.email)
  if (own === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  try {
    const response = applyAvatar(deps, own, '')
    if (response.ok) cleanUpOldAvatars(deps, own.playerId)
    return response
  } catch (error) {
    return avatarFailure(deps, error)
  }
})
