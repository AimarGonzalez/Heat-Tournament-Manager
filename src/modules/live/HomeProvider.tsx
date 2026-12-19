import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import type { GetHomeResponse } from '@shared/api/contract'
import { useApiQuery, useApiRuntime } from '../../api'
import type { QueryState } from '../../api'
import { useClock, useTicker } from '../../ui'
import { useScenario } from '../debug'
import { sessionOf, useSession } from '../identity'
import { HomeContext } from './homeContext'
import { LIVE_REFRESH_MS } from './refresh'

type Props = { readonly children: ReactNode }

export const HomeProvider = ({ children }: Props) => {
  const { client } = useApiRuntime()
  const ticks = useTicker(LIVE_REFRESH_MS)
  const [version, setVersion] = useState(0)
  const { state } = useSession()
  const callerId = sessionOf(state)?.player.playerId ?? null
  const fetcher = useCallback(() => client.getHome(), [client])
  const { scenario } = useScenario()
  const realQuery = useApiQuery(fetcher, ticks + version, scenario === null)
  const clock = useClock()
  const scenarioQuery = useMemo<QueryState<GetHomeResponse> | null>(
    () => (scenario === null ? null : { status: 'ready', data: scenario.home(clock()) }),
    [scenario, clock],
  )
  const query = scenarioQuery ?? realQuery
  const refresh = useCallback(() => setVersion((current) => current + 1), [])
  const { pathname } = useLocation()
  const lastKey = useRef(`${pathname}|${callerId}`)
  useEffect(() => {
    const key = `${pathname}|${callerId}`
    if (lastKey.current === key) return
    lastKey.current = key
    refresh()
  }, [pathname, callerId, refresh])
  const value = useMemo(() => ({ query, refresh }), [query, refresh])
  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>
}
