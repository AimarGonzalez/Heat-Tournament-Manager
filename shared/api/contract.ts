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
export type GetHomeResponse = {
  readonly championship: PublicChampionship | null
  readonly registeredPlayers: readonly PublicPlayer[]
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
}

export type ActionName = keyof ApiActions

export const ACTION_NAMES: readonly ActionName[] = [
  'ping',
  'getHome',
  'getSession',
  'updateProfile',
  'register',
  'getMyRegistration',
]

export type ActionAccess = 'public' | 'session'

export const ACTION_ACCESS: Readonly<Record<ActionName, ActionAccess>> = {
  ping: 'public',
  getHome: 'public',
  getSession: 'session',
  updateProfile: 'session',
  register: 'session',
  getMyRegistration: 'session',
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
