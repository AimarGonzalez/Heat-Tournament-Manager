import type { ActionName, ApiActions, ApiResponse } from '@shared/api/contract'
import type { ApiClient } from '@shared/api/client'
import type { Random } from '@shared/domain/random'
import { createRequestHandler } from '../../backend/src/http/router'
import { createMockDeps } from './mockDeps'
import type { MockDataset } from './mockData'

export type MockApiClientOptions = {
  readonly dataset: MockDataset
  readonly getIdToken: () => string | null
  readonly now: () => Date
  readonly random?: Random
}

export const createMockApiClient = ({
  dataset,
  getIdToken,
  now,
  random = Math.random,
}: MockApiClientOptions): ApiClient => {
  const handle = createRequestHandler(createMockDeps({ dataset, now, random }))

  const call = <A extends ActionName>(
    action: A,
    payload: ApiActions[A]['request'],
  ): Promise<ApiResponse<ApiActions[A]['response']>> =>
    Promise.resolve(
      handle({ method: 'POST', action, idToken: getIdToken() ?? undefined, payload }) as ApiResponse<
        ApiActions[A]['response']
      >,
    )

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
