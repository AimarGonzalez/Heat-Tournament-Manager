import type { ChampionshipStatus } from '../domain/types'

export type ErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'INVALID_INPUT'
  | 'CONFLICT'
  | 'INTERNAL'

export type ApiError = {
  readonly code: ErrorCode
  readonly message: string
}

export type ApiResponse<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: ApiError }

export type PublicPlayer = {
  readonly playerId: string
  readonly name: string
  readonly alias: string
  readonly displayName: string
  readonly avatarUrl: string
}

export type PrivatePlayer = PublicPlayer & {
  readonly email: string
  readonly category: number | null
}

export type PublicLocation = {
  readonly locationId: string
  readonly name: string
  readonly address: string
  readonly mapsUrl: string
}

export type PublicChampionshipDate = {
  readonly dateId: string
  readonly date: string
  readonly startTime: string
  readonly endTime: string
  readonly circuit: string
  readonly location: PublicLocation | null
}

export type PublicChampionship = {
  readonly championshipId: string
  readonly seasonId: string
  readonly name: string
  readonly status: ChampionshipStatus
  readonly dates: readonly PublicChampionshipDate[]
}

export type Environment = 'production' | 'test'

export type PingRequest = Record<string, never>
export type PingResponse = { readonly status: 'ok' }

export type GetHomeRequest = Record<string, never>
export type LiveTable = {
  readonly tableNumber: number
  readonly players: readonly PublicPlayer[]
}

export type LiveRace = {
  readonly raceNumber: number
  readonly finished: boolean
}

export type LiveResult = {
  readonly raceNumber: number
  readonly playerId: string
  readonly tableNumber: number
  readonly position: number
  readonly points: number
  readonly updatedBy: string
  readonly updatedAt: string
}

export type LiveStanding = {
  readonly player: PublicPlayer
  readonly totalPoints: number
  readonly rank: number
}

export type LiveNextRace = {
  readonly raceNumber: number
  readonly date: PublicChampionshipDate | null
}

export type LiveChampionship = PublicChampionship & {
  readonly raceCount: number
  readonly tableCount: number
  readonly tables: readonly LiveTable[]
  readonly bench: readonly PublicPlayer[]
  readonly races: readonly LiveRace[]
  readonly results: readonly LiveResult[]
  readonly standings: readonly LiveStanding[]
  readonly nextRace: LiveNextRace | null
}

export type GetHomeResponse = {
  readonly championship: PublicChampionship | null
  readonly registeredPlayers: readonly PublicPlayer[]
  readonly live: LiveChampionship | null
}

export type GetSessionRequest = Record<string, never>
export type GetSessionResponse = {
  readonly player: PrivatePlayer
  readonly isAdmin: boolean
  readonly environment: Environment
}

export type UpdateProfileRequest = { readonly alias: string }
export type UpdateProfileResponse = { readonly player: PrivatePlayer }

export type RegisterRequest = { readonly championshipId: string }
export type RegisterResponse = {
  readonly registeredCount: number
  readonly alreadyRegistered: boolean
}

export type GetMyRegistrationRequest = { readonly championshipId: string }
export type GetMyRegistrationResponse = {
  readonly registered: boolean
  readonly paid: boolean | null
}

export type LiveResponse = { readonly live: LiveChampionship }

export type StartChampionshipRequest = {
  readonly championshipId: string
  readonly raceCount: number
}

export type SetTableCountRequest = {
  readonly championshipId: string
  readonly tableCount: number
}

export type AssignTablesMode = 'category' | 'random'

export type AssignTablesRequest = {
  readonly championshipId: string
  readonly mode: AssignTablesMode
}

export type EmptyTablesRequest = { readonly championshipId: string }

export type MovePlayerRequest = {
  readonly championshipId: string
  readonly playerId: string
  readonly tableNumber: number | null
}

export type SetPlayerCategoryRequest = {
  readonly playerId: string
  readonly category: number | null
}
export type SetPlayerCategoryResponse = { readonly player: PrivatePlayer }

export type PositionEntry = {
  readonly playerId: string
  readonly position: number
}

export type SaveRaceResultsRequest = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly tableNumber: number
  readonly positions: readonly PositionEntry[]
}

export type GenerateDebugChampionshipRequest = {
  readonly playerCount: number
  readonly fillResults: boolean
}
export type GenerateDebugChampionshipResponse = { readonly championshipId: string }

export type ApiActions = {
  readonly ping: { readonly request: PingRequest; readonly response: PingResponse }
  readonly getHome: { readonly request: GetHomeRequest; readonly response: GetHomeResponse }
  readonly getSession: {
    readonly request: GetSessionRequest
    readonly response: GetSessionResponse
  }
  readonly updateProfile: {
    readonly request: UpdateProfileRequest
    readonly response: UpdateProfileResponse
  }
  readonly register: { readonly request: RegisterRequest; readonly response: RegisterResponse }
  readonly getMyRegistration: {
    readonly request: GetMyRegistrationRequest
    readonly response: GetMyRegistrationResponse
  }
  readonly startChampionship: {
    readonly request: StartChampionshipRequest
    readonly response: LiveResponse
  }
  readonly setTableCount: { readonly request: SetTableCountRequest; readonly response: LiveResponse }
  readonly assignTables: { readonly request: AssignTablesRequest; readonly response: LiveResponse }
  readonly emptyTables: { readonly request: EmptyTablesRequest; readonly response: LiveResponse }
  readonly movePlayer: { readonly request: MovePlayerRequest; readonly response: LiveResponse }
  readonly setPlayerCategory: {
    readonly request: SetPlayerCategoryRequest
    readonly response: SetPlayerCategoryResponse
  }
  readonly saveRaceResults: {
    readonly request: SaveRaceResultsRequest
    readonly response: LiveResponse
  }
  readonly generateDebugChampionship: {
    readonly request: GenerateDebugChampionshipRequest
    readonly response: GenerateDebugChampionshipResponse
  }
}

export type ActionName = keyof ApiActions

export const ACTION_NAMES: readonly ActionName[] = [
  'ping',
  'getHome',
  'getSession',
  'updateProfile',
  'register',
  'getMyRegistration',
  'startChampionship',
  'setTableCount',
  'assignTables',
  'emptyTables',
  'movePlayer',
  'setPlayerCategory',
  'saveRaceResults',
  'generateDebugChampionship',
]

export type ActionAccess = 'public' | 'session' | 'admin'

export const ACTION_ACCESS: Readonly<Record<ActionName, ActionAccess>> = {
  ping: 'public',
  getHome: 'public',
  getSession: 'session',
  updateProfile: 'session',
  register: 'session',
  getMyRegistration: 'session',
  startChampionship: 'admin',
  setTableCount: 'admin',
  assignTables: 'admin',
  emptyTables: 'admin',
  movePlayer: 'admin',
  setPlayerCategory: 'admin',
  saveRaceResults: 'session',
  generateDebugChampionship: 'admin',
}

export type PostBody = {
  readonly action: string
  readonly idToken?: string
  readonly payload?: unknown
}

export const ok = <T>(data: T): ApiResponse<T> => ({ ok: true, data })

export const fail = (code: ErrorCode, message: string): ApiResponse<never> => ({
  ok: false,
  error: { code, message },
})
