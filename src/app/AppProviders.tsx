import { useState } from 'react'
import type { ReactNode } from 'react'
import { ApiProvider } from '../api'
import type { ApiConfig } from '../api'
import { DebugGuard, DebugProvider, useDebug } from '../modules/debug'
import { SessionProvider, createTokenStore } from '../modules/identity'
import { ClockContext } from '../ui'
import type { Clock } from '../ui'

export type AppEnvironment = {
  readonly config: ApiConfig
  readonly now: Clock
  readonly localStorage: Storage
  readonly sessionStorage: Storage
}

type ScopeProps = {
  readonly environment: AppEnvironment
  readonly children: ReactNode
}

const ApiScope = ({ environment, children }: ScopeProps) => {
  const { debug } = useDebug()
  const [tokenStore] = useState(() => createTokenStore(environment.sessionStorage, environment.now))
  return (
    <ApiProvider
      config={environment.config}
      debug={debug}
      getIdToken={tokenStore.get}
      now={environment.now}
    >
      <SessionProvider tokenStore={tokenStore}>
        <DebugGuard />
        {children}
      </SessionProvider>
    </ApiProvider>
  )
}

export const AppProviders = ({ environment, children }: ScopeProps) => (
  <ClockContext.Provider value={environment.now}>
    <DebugProvider storage={environment.localStorage}>
      <ApiScope environment={environment}>{children}</ApiScope>
    </DebugProvider>
  </ClockContext.Provider>
)
