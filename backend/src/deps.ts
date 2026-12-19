import type { Environment } from '@shared/api/contract'
import type { Random } from '@shared/domain/random'
import type { DateFormatter } from './store/codec'
import type { AvatarStore } from './avatar/store'
import type { Cache } from './cache/cache'
import type { TokenVerifier } from './identity/tokenVerifier'
import type { TableStore } from './store/table'

export type Config = {
  readonly oauthClientId: string
  readonly environment: Environment
  readonly openTestEnvironment?: boolean
}

export type Clock = () => Date

export type Deps = {
  readonly store: TableStore
  readonly clock: Clock
  readonly random: Random
  readonly formatDate: DateFormatter
  readonly tokenVerifier: TokenVerifier
  readonly cache: Cache
  readonly avatarStore: AvatarStore
  readonly config: Config
  readonly logError: (error: unknown) => void
}

export const SPREADSHEET_TIME_ZONE = 'Europe/Madrid'

export const today = (deps: Pick<Deps, 'clock' | 'formatDate'>): string =>
  deps.formatDate(deps.clock(), 'yyyy-MM-dd')
