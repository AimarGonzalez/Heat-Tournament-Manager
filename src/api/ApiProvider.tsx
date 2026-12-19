import { useMemo } from 'react'
import type { ReactNode } from 'react'
import type { Random } from '@shared/domain/random'
import type { MockDataset } from './mockData'
import { createApiRuntime } from './apiConfig'
import type { ApiConfig } from './apiConfig'
import { ApiContext } from './apiContext'

type Props = {
  readonly config: ApiConfig
  readonly debug: boolean
  readonly getIdToken: () => string | null
  readonly now: () => Date
  readonly mockDataset?: (debug: boolean) => MockDataset
  readonly random?: Random
  readonly children: ReactNode
}

export const ApiProvider = ({ config, debug, getIdToken, now, mockDataset, random, children }: Props) => {
  const runtime = useMemo(
    () => createApiRuntime({ config, debug, getIdToken, now, mockDataset, random }),
    [config, debug, getIdToken, now, mockDataset, random],
  )
  return <ApiContext.Provider value={runtime}>{children}</ApiContext.Provider>
}
