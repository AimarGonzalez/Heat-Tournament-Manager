import { useCallback } from 'react'
import { useApiQuery, useApiRuntime } from '../../api'
import { useTicker } from '../../ui'
import { LIVE_REFRESH_MS } from './refresh'

export const useHasLive = (): boolean => {
  const { client } = useApiRuntime()
  const ticks = useTicker(LIVE_REFRESH_MS)
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher, ticks)
  return query.status === 'ready' && query.data.live !== null
}
