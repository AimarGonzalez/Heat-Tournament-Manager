import { fail, ok, type AdminRegistration, type ApiActions, type ApiResponse } from '@shared/api/contract'
import type { Registration } from '@shared/domain/types'
import { logChange } from '../audit/service'
import { invalidateHome } from '../competition/homeCache'
import { findChampionship } from '../competition/service'
import type { Deps } from '../deps'
import { asSession, readString } from '../http/handler'
import { readBoolean } from '../http/input'
import type { Caller } from '../identity/service'
import { actorIdOf, findPlayerById, listPlayers } from '../identity/service'
import { toPrivatePlayer } from '../privacy/projections'
import { canEditRegistrations } from '../registration/rules'
import {
  getRegistration,
  listRegistrations,
  registerManually,
  removeRegistrationRow,
  updatePaid,
} from '../registration/service'
import { removeSeat } from '../seating/service'

const toAdminRegistration = (r: Registration): AdminRegistration => ({
  championshipId: r.championshipId,
  playerId: r.playerId,
  registeredAt: r.registeredAt,
  source: r.source,
  paid: r.paid,
  paidAt: r.paidAt,
})

const registrationValue = (r: Registration): string =>
  JSON.stringify({ source: r.source, paid: r.paid, paidAt: r.paidAt })

const keyOf = (championshipId: string, playerId: string): string => `${championshipId}|${playerId}`

export const getAdminOverview = asSession<'getAdminOverview'>((deps, _caller, payload) => {
  const championshipId = readString(payload, 'championshipId')
  if (championshipId === null) return fail('INVALID_INPUT', 'Falta el campeonato')
  if (findChampionship(deps, championshipId) === null) return fail('NOT_FOUND', 'Campeonato no encontrado')
  return ok({
    players: listPlayers(deps).map(toPrivatePlayer),
    registrations: listRegistrations(deps, championshipId).map(toAdminRegistration),
  })
})

type Target = {
  readonly championshipId: string
  readonly playerId: string
}

const readTarget = (payload: unknown): Target | null => {
  const championshipId = readString(payload, 'championshipId')
  const playerId = readString(payload, 'playerId')
  return championshipId === null || playerId === null ? null : { championshipId, playerId }
}

const withTarget =
  <A extends 'setPaid' | 'adminRegister' | 'removeRegistration'>(
    run: (deps: Deps, caller: Caller, target: Target, payload: unknown) => ApiResponse<ApiActions[A]['response']>,
  ) =>
  asSession<A>((deps, caller, payload) => {
    const target = readTarget(payload)
    if (target === null) return fail('INVALID_INPUT', 'Faltan el campeonato o el jugador')
    if (findChampionship(deps, target.championshipId) === null) {
      return fail('NOT_FOUND', 'Campeonato no encontrado')
    }
    return run(deps, caller, target, payload)
  })

export const setPaid = withTarget<'setPaid'>((deps, caller, { championshipId, playerId }, payload) => {
  const paid = readBoolean(payload, 'paid')
  if (paid === null) return fail('INVALID_INPUT', 'Falta indicar si ha pagado')
  const change = updatePaid(deps, championshipId, playerId, paid)
  if (change === null) return fail('NOT_FOUND', 'El jugador no está inscrito')
  if (change.before.paid !== change.after.paid) {
    logChange(
      deps,
      actorIdOf(deps, caller),
      'Registration',
      keyOf(championshipId, playerId),
      registrationValue(change.before),
      registrationValue(change.after),
    )
    invalidateHome(deps)
  }
  return ok({ registration: toAdminRegistration(change.after) })
})

export const adminRegister = withTarget<'adminRegister'>((deps, caller, { championshipId, playerId }) => {
  const championship = findChampionship(deps, championshipId)
  if (championship === null || !canEditRegistrations(championship)) {
    return fail('CONFLICT', 'El campeonato está cerrado')
  }
  if (findPlayerById(deps, playerId) === null) return fail('NOT_FOUND', 'Jugador no encontrado')
  const { registration, created } = registerManually(deps, championshipId, playerId)
  if (created) {
    logChange(deps, actorIdOf(deps, caller), 'Registration', keyOf(championshipId, playerId), '', registrationValue(registration))
    invalidateHome(deps)
  }
  return ok({ registration: toAdminRegistration(registration) })
})

export const removeRegistration = withTarget<'removeRegistration'>(
  (deps, caller, { championshipId, playerId }) => {
    const championship = findChampionship(deps, championshipId)
    if (championship === null || !canEditRegistrations(championship)) {
      return fail('CONFLICT', 'El campeonato está cerrado')
    }
    if (getRegistration(deps, championshipId, playerId) === null) return ok({ removed: false })
    const removed = removeRegistrationRow(deps, championshipId, playerId)
    removeSeat(deps, championshipId, playerId)
    if (removed !== null) {
      logChange(deps, actorIdOf(deps, caller), 'Registration', keyOf(championshipId, playerId), registrationValue(removed), '')
      invalidateHome(deps)
    }
    return ok({ removed: removed !== null })
  },
)
