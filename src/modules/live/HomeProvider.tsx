import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useApiQuery, useApiRuntime } from '../../api'
import { useTicker } from '../../ui'
import { HomeContext } from './homeContext'
import { LIVE_REFRESH_MS } from './refresh'

type Props = { readonly children: ReactNode }

export const HomeProvider = ({ children }: Props) => {
  const { client } = useApiRuntime()
  const ticks = useTicker(LIVE_REFRESH_MS)
  const [version, setVersion] = useState(0)
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher, ticks + version)
  const refresh = useCallback(() => setVersion((current) => current + 1), [])
  const { pathname } = useLocation()
  const lastPath = useRef(pathname)
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    refresh()
  }, [pathname, refresh])
  const value = useMemo(() => ({ query, refresh }), [query, refresh])
  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>
}
