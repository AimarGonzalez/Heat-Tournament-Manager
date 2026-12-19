import { createContext, useContext } from 'react'
import type { ApiRuntime } from './apiConfig'

export const ApiContext = createContext<ApiRuntime | null>(null)

export const useApiRuntime = (): ApiRuntime => {
  const runtime = useContext(ApiContext)
  if (runtime === null) throw new Error('useApiRuntime must be used inside ApiProvider')
  return runtime
}
