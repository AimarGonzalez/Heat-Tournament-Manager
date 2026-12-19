import { fail, ok } from '@shared/api/contract'
import type {
  ApiResponse,
  PrivatePlayer,
  PublicPlayer,
} from '@shared/api/contract'
import type { ApiClient } from '@shared/api/client'
import { MAX_ALIAS_LENGTH, validateAlias } from '@shared/domain/alias'
import { displayName } from '@shared/domain/types'
import { playerIdFromMockToken } from './mockData'
import type { MockDataset, MockRegistration } from './mockData'

export type MockApiClientOptions = {
  readonly dataset: MockDataset
  readonly getIdToken: () => string | null
  readonly now: () => Date
}

const toPublic = ({ playerId, name, alias, displayName: shown, avatarUrl }: PrivatePlayer): PublicPlayer => ({
  playerId,
  name,
  alias,
  displayName: shown,
  avatarUrl,
})

const withAlias = (player: PrivatePlayer, alias: string): PrivatePlayer => ({
  ...player,
  alias,
  displayName: displayName({ name: player.name, alias }),
})

const unavailable = async (): Promise<ApiResponse<never>> =>
  fail('INTERNAL', 'No disponible en modo demo')

export const createMockApiClient = ({ dataset, getIdToken, now }: MockApiClientOptions): ApiClient => {
  let players: readonly PrivatePlayer[] = dataset.players
  let registrations: readonly MockRegistration[] = dataset.registrations

  const currentPlayer = (): PrivatePlayer | null => {
    const token = getIdToken()
    const playerId = token === null ? null : playerIdFromMockToken(token)
    return players.find((candidate) => candidate.playerId === playerId) ?? null
  }

  const isAdmin = (player: PrivatePlayer): boolean => dataset.adminIds.includes(player.playerId)

  const guard = <T>(needsSession: boolean, run: (player: PrivatePlayer | null) => ApiResponse<T>) =>
    async (): Promise<ApiResponse<T>> => {
      const player = currentPlayer()
      if (dataset.environment === 'test') {
        if (player === null) return fail('UNAUTHENTICATED', 'Inicia sesión para continuar.')
        if (!isAdmin(player)) return fail('FORBIDDEN', 'El modo debug es solo para administradores.')
      }
      if (needsSession && player === null) return fail('UNAUTHENTICATED', 'Inicia sesión para continuar.')
      return run(player)
    }

  const registeredPlayers = (): readonly PublicPlayer[] =>
    registrations.flatMap(({ playerId }) => {
      const found = players.find((candidate) => candidate.playerId === playerId)
      return found === undefined ? [] : [toPublic(found)]
    })

  const futureChampionship = () => {
    const { championship } = dataset
    if (championship === null || championship.status !== 'published') return null
    const upcoming = championship.dates.some((date) => new Date(`${date.date}T23:59:59`) >= now())
    return upcoming ? championship : null
  }

  return {
    ping: guard(false, () => ok({ status: 'ok' as const })),
    getHome: guard(false, () =>
      ok({ championship: futureChampionship(), registeredPlayers: registeredPlayers(), live: null }),
    ),
    getSession: guard(true, (player) =>
      player === null
        ? fail('UNAUTHENTICATED', 'Inicia sesión para continuar.')
        : ok({ player, isAdmin: isAdmin(player), environment: dataset.environment }),
    ),
    updateProfile: (request) =>
      guard(true, (player) => {
        if (player === null) return fail('UNAUTHENTICATED', 'Inicia sesión para continuar.')
        const alias = validateAlias(request.alias)
        if (!alias.ok) {
          return fail('INVALID_INPUT', `El alias no puede superar ${MAX_ALIAS_LENGTH} caracteres.`)
        }
        const updated = withAlias(player, alias.value)
        players = players.map((candidate) => (candidate.playerId === updated.playerId ? updated : candidate))
        return ok({ player: updated })
      })(),
    register: (request) =>
      guard(true, (player) => {
        if (player === null) return fail('UNAUTHENTICATED', 'Inicia sesión para continuar.')
        const { championship } = dataset
        if (championship?.championshipId !== request.championshipId) {
          return fail('NOT_FOUND', 'El campeonato no existe.')
        }
        if (championship.status !== 'published') {
          return fail('CONFLICT', 'El campeonato no admite inscripciones.')
        }
        const alreadyRegistered = registrations.some((entry) => entry.playerId === player.playerId)
        if (!alreadyRegistered) {
          registrations = [...registrations, { playerId: player.playerId, paid: false }]
        }
        return ok({ registeredCount: registrations.length, alreadyRegistered })
      })(),
    getMyRegistration: (request) =>
      guard(true, (player) => {
        if (player === null) return fail('UNAUTHENTICATED', 'Inicia sesión para continuar.')
        if (dataset.championship?.championshipId !== request.championshipId) {
          return fail('NOT_FOUND', 'El campeonato no existe.')
        }
        const mine = registrations.find((entry) => entry.playerId === player.playerId)
        return ok({ registered: mine !== undefined, paid: mine === undefined ? null : mine.paid })
      })(),
    startChampionship: unavailable,
    setTableCount: unavailable,
    assignTables: unavailable,
    emptyTables: unavailable,
    movePlayer: unavailable,
    setPlayerCategory: unavailable,
    saveRaceResults: unavailable,
    generateDebugChampionship: unavailable,
  }
}
