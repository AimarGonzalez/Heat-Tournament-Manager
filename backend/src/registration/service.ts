import type { Player, Registration } from '@shared/domain/types'
import type { Deps } from '../deps'
import { newWebRegistration, findRegistration, registrationsOf } from './rules'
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
