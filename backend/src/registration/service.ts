import type { Player, Registration } from '@shared/domain/types'
import type { Deps } from '../deps'
import {
  findRegistration,
  newManualRegistration,
  newWebRegistration,
  registrationsOf,
  withPaid,
} from './rules'
import { registrationsTable } from './tables'

export const listRegistrations = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
): readonly Registration[] => registrationsOf(deps.store.readAll(registrationsTable), championshipId)

export const registeredPlayers = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
  players: readonly Player[],
): readonly Player[] =>
  listRegistrations(deps, championshipId).flatMap((r) => {
    const player = players.find((p) => p.playerId === r.playerId)
    return player === undefined ? [] : [player]
  })

export const getRegistration = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
  playerId: string,
): Registration | null =>
  findRegistration(deps.store.readAll(registrationsTable), championshipId, playerId)

export const registerPlayer = (
  deps: Pick<Deps, 'store' | 'clock'>,
  championshipId: string,
  playerId: string,
): { readonly registeredCount: number; readonly alreadyRegistered: boolean } =>
  deps.store.withLock(() => {
    const alreadyRegistered = getRegistration(deps, championshipId, playerId) !== null
    if (!alreadyRegistered) {
      deps.store.append(
        registrationsTable,
        newWebRegistration(championshipId, playerId, deps.clock().toISOString()),
      )
    }
    return { registeredCount: listRegistrations(deps, championshipId).length, alreadyRegistered }
  })

const sameRegistration = (championshipId: string, playerId: string) => (row: Registration) =>
  row.championshipId === championshipId && row.playerId === playerId

export const registerManually = (
  deps: Pick<Deps, 'store' | 'clock'>,
  championshipId: string,
  playerId: string,
): { readonly registration: Registration; readonly created: boolean } =>
  deps.store.withLock(() => {
    const existing = getRegistration(deps, championshipId, playerId)
    if (existing !== null) return { registration: existing, created: false }
    const registration = newManualRegistration(championshipId, playerId, deps.clock().toISOString())
    deps.store.append(registrationsTable, registration)
    return { registration, created: true }
  })

export const updatePaid = (
  deps: Pick<Deps, 'store' | 'clock'>,
  championshipId: string,
  playerId: string,
  paid: boolean,
): { readonly before: Registration; readonly after: Registration } | null =>
  deps.store.withLock(() => {
    const before = getRegistration(deps, championshipId, playerId)
    if (before === null) return null
    const after = withPaid(before, paid, deps.clock().toISOString())
    if (after.paid !== before.paid) {
      deps.store.update(registrationsTable, sameRegistration(championshipId, playerId), {
        paid: after.paid,
        paidAt: after.paidAt,
      })
    }
    return { before, after }
  })

export const removeRegistrationRow = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
  playerId: string,
): Registration | null =>
  deps.store.withLock(() => {
    const existing = getRegistration(deps, championshipId, playerId)
    if (existing === null) return null
    deps.store.remove(registrationsTable, sameRegistration(championshipId, playerId))
    return existing
  })
