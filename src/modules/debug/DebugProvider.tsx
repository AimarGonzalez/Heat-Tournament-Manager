import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { DebugContext } from './debugContext'
import type { DebugContextValue } from './debugContext'

const KEY = 'heat.debug'

type Props = { readonly storage: Storage; readonly children: ReactNode }

export const DebugProvider = ({ storage, children }: Props) => {
  const [debug, setDebugState] = useState(() => storage.getItem(KEY) === 'true')

  const setDebug = useCallback(
    (enabled: boolean) => {
      if (enabled) storage.setItem(KEY, 'true')
      else storage.removeItem(KEY)
      setDebugState(enabled)
    },
    [storage],
  )

  const value = useMemo<DebugContextValue>(() => ({ debug, setDebug }), [debug, setDebug])
  return <DebugContext.Provider value={value}>{children}</DebugContext.Provider>
}
