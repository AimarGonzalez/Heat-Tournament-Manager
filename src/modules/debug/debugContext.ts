import { createContext, useContext } from 'react'

export type DebugContextValue = {
  readonly debug: boolean
  readonly setDebug: (enabled: boolean) => void
}

export const DebugContext = createContext<DebugContextValue | null>(null)

export const useDebug = (): DebugContextValue => {
  const value = useContext(DebugContext)
  if (value === null) throw new Error('useDebug must be used inside DebugProvider')
  return value
}
