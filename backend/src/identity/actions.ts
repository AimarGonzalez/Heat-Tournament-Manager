import { fail, ok } from '@shared/api/contract'
import { invalidate } from '../cache/cache'
import { HOME_CACHE_KEY } from '../competition/actions'
import { asSession } from '../http/handler'
import { toPrivatePlayer } from '../privacy/projections'
import { validateAlias } from './rules'
import { ensurePlayer, findPlayerByEmail, setAlias } from './service'

export const getSession = asSession<'getSession'>((deps, caller) => {
  const { player, created } = ensurePlayer(deps, caller)
  if (created) invalidate(deps.cache, [HOME_CACHE_KEY])
  return ok({
    player: toPrivatePlayer(player),
    isAdmin: caller.isAdmin,
    environment: deps.config.environment,
  })
})

export const updateProfile = asSession<'updateProfile'>((deps, caller, payload) => {
  const alias = validateAlias((payload as { alias?: unknown } | null)?.alias)
  if (!alias.ok) return fail('INVALID_INPUT', alias.message)
  const own = findPlayerByEmail(deps, caller.email)
  if (own === null) return fail('NOT_FOUND', 'Player not found')
  const updated = setAlias(deps, own.playerId, alias.alias)
  if (updated === null) return fail('NOT_FOUND', 'Player not found')
  invalidate(deps.cache, [HOME_CACHE_KEY])
  return ok({ player: toPrivatePlayer(updated) })
})
