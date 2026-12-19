import { ACTION_ACCESS, fail } from '@shared/api/contract'
import type { ActionName, ApiActions, ApiResponse } from '@shared/api/contract'
import type { ApiClient } from '@shared/api/client'

export type FetchFn = (input: string, init?: RequestInit) => Promise<Response>

export type HttpApiClientOptions = {
  readonly baseUrl: string
  readonly getIdToken: () => string | null
  readonly forcePost: boolean
  readonly fetchFn?: FetchFn
}

const internalError = (): ApiResponse<never> => fail('INTERNAL', 'No se pudo conectar con el servidor.')

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isEnvelope = (value: unknown): boolean => {
  if (!isRecord(value)) return false
  if (value.ok === true) return 'data' in value
  if (value.ok === false) {
    const { error } = value
    return isRecord(error) && typeof error.code === 'string' && typeof error.message === 'string'
  }
  return false
}

const readEnvelope = async <T>(response: Response): Promise<ApiResponse<T>> => {
  try {
    const body: unknown = await response.json()
    return isEnvelope(body) ? (body as ApiResponse<T>) : internalError()
  } catch {
    return internalError()
  }
}

export const createHttpApiClient = ({
  baseUrl,
  getIdToken,
  forcePost,
  fetchFn = (input, init) => fetch(input, init),
}: HttpApiClientOptions): ApiClient => {
  const call = async <A extends ActionName>(
    action: A,
    payload: ApiActions[A]['request'],
  ): Promise<ApiResponse<ApiActions[A]['response']>> => {
    const idToken = getIdToken()
    const needsSession = ACTION_ACCESS[action] !== 'public'
    if (needsSession && idToken === null) return fail('UNAUTHENTICATED', 'Inicia sesión para continuar.')

    try {
      const response =
        forcePost || needsSession
          ? await fetchFn(baseUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain' },
              body: JSON.stringify({ action, idToken: idToken ?? undefined, payload }),
            })
          : await fetchFn(`${baseUrl}?action=${encodeURIComponent(action)}`)
      return await readEnvelope<ApiActions[A]['response']>(response)
    } catch {
      return internalError()
    }
  }

  return {
    ping: () => call('ping', {}),
    getHome: () => call('getHome', {}),
    getSession: () => call('getSession', {}),
    updateProfile: (request) => call('updateProfile', request),
    uploadAvatar: (request) => call('uploadAvatar', request),
    removeAvatar: (request) => call('removeAvatar', request),
    register: (request) => call('register', request),
    getMyRegistration: (request) => call('getMyRegistration', request),
    startChampionship: (request) => call('startChampionship', request),
    setTableCount: (request) => call('setTableCount', request),
    assignTables: (request) => call('assignTables', request),
    emptyTables: (request) => call('emptyTables', request),
    movePlayer: (request) => call('movePlayer', request),
    setPlayerCategory: (request) => call('setPlayerCategory', request),
    saveRaceResults: (request) => call('saveRaceResults', request),
    generateDebugChampionship: (request) => call('generateDebugChampionship', request),
    saveRaceCards: (request) => call('saveRaceCards', request),
    validate: (request) => call('validate', request),
    closeChampionship: (request) => call('closeChampionship', request),
    getTrophyRoom: (request) => call('getTrophyRoom', request),
    getHistory: (request) => call('getHistory', request),
    getChampionship: (request) => call('getChampionship', request),
    getAdminOverview: (request) => call('getAdminOverview', request),
    setPaid: (request) => call('setPaid', request),
    adminRegister: (request) => call('adminRegister', request),
    removeRegistration: (request) => call('removeRegistration', request),
  }
}
