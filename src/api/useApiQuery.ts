import { useEffect, useState } from 'react'
import type { ApiResponse } from '@shared/api/contract'

export type QueryState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly data: T }
  | { readonly status: 'error'; readonly message: string }

type Settled<T> = { readonly fetcher: () => Promise<ApiResponse<T>>; readonly response: ApiResponse<T> }

export const useApiQuery = <T>(
  fetcher: () => Promise<ApiResponse<T>>,
  refreshKey: number | string = 0,
  enabled = true,
): QueryState<T> => {
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    void fetcher().then((response) => {
      if (cancelled) return
      setSettled((prev) =>
        prev !== null && prev.fetcher === fetcher && JSON.stringify(prev.response) === JSON.stringify(response)
          ? prev
          : { fetcher, response },
      )
    })
    return () => {
      cancelled = true
    }
  }, [fetcher, refreshKey, enabled])

  if (!enabled && settled !== null) setSettled(null)

  if (!enabled || settled === null || settled.fetcher !== fetcher) return { status: 'loading' }
  return settled.response.ok
    ? { status: 'ready', data: settled.response.data }
    : { status: 'error', message: settled.response.error.message }
}
