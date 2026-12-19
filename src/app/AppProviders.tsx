import { useState } from 'react'
import type { ReactNode } from 'react'
import { ApiProvider } from '../api'
import type { ApiConfig } from '../api'
import type { MockDataset } from '../api/mockData'
import type { Random } from '@shared/domain/random'
import { DebugGuard, DebugProvider, ScenarioProvider, useDebug } from '../modules/debug'
import { ImageResizerContext, canvasResizer } from '../modules/profile'
import type { ImageResizer } from '../modules/profile'
import { SessionProvider, createTokenStore } from '../modules/identity'
import { ClockContext, SchedulerContext, browserScheduler } from '../ui'
import type { Clock, Scheduler } from '../ui'

export type AppEnvironment = {
  readonly config: ApiConfig
  readonly now: Clock
  readonly localStorage: Storage
  readonly sessionStorage: Storage
  readonly scheduler?: Scheduler
  readonly mockDataset?: (debug: boolean) => MockDataset
  readonly random?: Random
  readonly resizeImage?: ImageResizer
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
      mockDataset={environment.mockDataset}
      random={environment.random}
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
    <SchedulerContext.Provider value={environment.scheduler ?? browserScheduler}>
      <DebugProvider storage={environment.localStorage}>
        <ImageResizerContext.Provider value={environment.resizeImage ?? canvasResizer}>
          <ScenarioProvider storage={environment.sessionStorage}>
            <ApiScope environment={environment}>{children}</ApiScope>
          </ScenarioProvider>
        </ImageResizerContext.Provider>
      </DebugProvider>
    </SchedulerContext.Provider>
  </ClockContext.Provider>
)
