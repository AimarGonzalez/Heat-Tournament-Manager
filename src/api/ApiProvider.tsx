import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { createApiRuntime } from './apiConfig'
import type { ApiConfig } from './apiConfig'
import { ApiContext } from './apiContext'

type Props = {
  readonly config: ApiConfig
  readonly debug: boolean
  readonly getIdToken: () => string | null
  readonly now: () => Date
  readonly children: ReactNode
}

export const ApiProvider = ({ config, debug, getIdToken, now, children }: Props) => {
  const runtime = useMemo(
    () => createApiRuntime({ config, debug, getIdToken, now }),
    [config, debug, getIdToken, now],
  )
  return <ApiContext.Provider value={runtime}>{children}</ApiContext.Provider>
}
