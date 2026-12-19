import { act, renderHook, waitFor } from '@testing-library/react'
import type { ApiResponse } from '@shared/api/contract'
import { useApiQuery } from './useApiQuery'

const response = (value: number): ApiResponse<number> => ({ ok: true, data: value })

describe('useApiQuery', () => {
  it('does not show the old response as ready when it is re-enabled', async () => {
    let resolveSecond: (value: ApiResponse<number>) => void = () => undefined
    const calls: (() => Promise<ApiResponse<number>>)[] = [
      () => Promise.resolve(response(1)),
      () => new Promise((resolve) => (resolveSecond = resolve)),
    ]
    let call = 0
    const fetcher = () => calls[call++]!()
    const { result, rerender } = renderHook(({ enabled }) => useApiQuery(fetcher, 0, enabled), {
      initialProps: { enabled: true },
    })
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', data: 1 }))

    rerender({ enabled: false })
    expect(result.current.status).toBe('loading')

    rerender({ enabled: true })
    expect(result.current.status).toBe('loading')

    await act(async () => resolveSecond(response(2)))
    expect(result.current).toEqual({ status: 'ready', data: 2 })
  })
})
