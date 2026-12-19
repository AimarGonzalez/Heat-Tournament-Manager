import { createHttpApiClient } from './httpApiClient'
import { createMockApiClient } from './mockApiClient'
import { createMockDataset, createMockDebugDataset, mockLoginUsers } from './mockData'
import type { MockLoginUser } from './mockData'
import type { ApiClient } from '@shared/api/client'
import type { Random } from '@shared/domain/random'
import type { MockDataset } from './mockData'

export type ApiConfig = {
  readonly mode: 'mock' | 'http'
  readonly apiUrl: string
  readonly apiUrlTest: string
  readonly googleClientId: string
}

export type LoginMethod =
  | { readonly kind: 'google'; readonly clientId: string }
  | { readonly kind: 'mock'; readonly users: readonly MockLoginUser[] }

export type ApiRuntime = {
  readonly client: ApiClient
  readonly login: LoginMethod
}

type EnvLike = Partial<Record<string, string | undefined>>

export const readApiConfig = (env: EnvLike): ApiConfig => ({
  mode: env.VITE_API_MODE === 'http' ? 'http' : 'mock',
  apiUrl: env.VITE_API_URL ?? '',
  apiUrlTest: env.VITE_API_URL_TEST ?? '',
  googleClientId: env.VITE_GOOGLE_CLIENT_ID ?? '',
})

export type CreateRuntimeInput = {
  readonly config: ApiConfig
  readonly debug: boolean
  readonly getIdToken: () => string | null
  readonly now: () => Date
  readonly mockDataset?: (debug: boolean) => MockDataset
  readonly random?: Random
}

export const createApiRuntime = ({
  config,
  debug,
  getIdToken,
  now,
  mockDataset,
  random,
}: CreateRuntimeInput): ApiRuntime => {
  if (config.mode === 'http') {
    return {
      client: createHttpApiClient({
        baseUrl: debug ? config.apiUrlTest : config.apiUrl,
        getIdToken,
        forcePost: debug,
      }),
      login: { kind: 'google', clientId: config.googleClientId },
    }
  }
  const dataset =
    mockDataset?.(debug) ?? (debug ? createMockDebugDataset(now()) : createMockDataset(now()))
  return {
    client: createMockApiClient({ dataset, getIdToken, now, random }),
    login: { kind: 'mock', users: mockLoginUsers(dataset) },
  }
}
