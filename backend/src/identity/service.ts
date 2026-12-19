import type { Player } from '@shared/domain/types'
import type { Deps } from '../deps'
import { adminsTable, playersTable } from './tables'
import { buildNewPlayer, nextPlayerId, sameEmail } from './rules'
import type { VerifiedIdentity } from './tokenVerifier'

export type Caller = {
  readonly email: string
  readonly name: string
  readonly isAdmin: boolean
}

type StoreDeps = Pick<Deps, 'store' | 'clock'>

export const resolveCaller = (deps: Pick<Deps, 'store'>, identity: VerifiedIdentity): Caller => ({
  email: identity.email,
  name: identity.name,
  isAdmin: deps.store.readAll(adminsTable).some((admin) => sameEmail(admin.email, identity.email)),
})

export const actorIdOf = (deps: Pick<Deps, 'store'>, caller: Caller): string =>
  findPlayerByEmail(deps, caller.email)?.playerId ?? caller.email

export const findPlayerByEmail = (deps: Pick<Deps, 'store'>, email: string): Player | null =>
  deps.store.readAll(playersTable).find((player) => sameEmail(player.email, email)) ?? null

export const listPlayers = (deps: Pick<Deps, 'store'>): readonly Player[] =>
  deps.store.readAll(playersTable)

export const ensurePlayer = (
  deps: StoreDeps,
  caller: Caller,
): { readonly player: Player; readonly created: boolean } =>
  deps.store.withLock(() => {
    const existing = findPlayerByEmail(deps, caller.email)
    if (existing !== null) return { player: existing, created: false }
    const player = buildNewPlayer(
      nextPlayerId(listPlayers(deps).map((p) => p.playerId)),
      caller,
      deps.clock().toISOString(),
    )
    deps.store.append(playersTable, player)
    return { player, created: true }
  })

export const setAlias = (deps: Pick<Deps, 'store'>, playerId: string, alias: string): Player | null => {
  deps.store.update(playersTable, (p) => p.playerId === playerId, { alias })
  return listPlayers(deps).find((p) => p.playerId === playerId) ?? null
}

export const setAvatarUrl = (
  deps: Pick<Deps, 'store'>,
  playerId: string,
  avatarUrl: string,
): Player | null => {
  deps.store.update(playersTable, (p) => p.playerId === playerId, { avatarUrl })
  return findPlayerById(deps, playerId)
}

export const findPlayerById = (deps: Pick<Deps, 'store'>, playerId: string): Player | null =>
  listPlayers(deps).find((p) => p.playerId === playerId) ?? null

export const setCategory = (
  deps: Pick<Deps, 'store'>,
  playerId: string,
  category: number | null,
): Player | null => {
  deps.store.update(playersTable, (p) => p.playerId === playerId, { category })
  return findPlayerById(deps, playerId)
}
