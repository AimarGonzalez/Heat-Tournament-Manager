import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { ApiClient } from '@shared/api/client'
import type { ApiResponse, GetSessionResponse, PrivatePlayer } from '@shared/api/contract'
import { useApiRuntime } from '../../api'
import { SessionContext } from './sessionContext'
import type { SessionContextValue, SessionState } from './sessionContext'
import type { TokenStore } from './tokenStore'

type Loaded = {
  readonly client: ApiClient
  readonly token: string
  readonly response: ApiResponse<GetSessionResponse>
}

const deriveState = (client: ApiClient, token: string | null, loaded: Loaded | null): SessionState => {
  if (token === null) return { status: 'anonymous', rejection: null }
  if (loaded === null || loaded.client !== client || loaded.token !== token) return { status: 'loading' }
  return loaded.response.ok
    ? { status: 'authenticated', session: loaded.response.data }
    : { status: 'anonymous', rejection: loaded.response.error.code }
}

type Props = { readonly tokenStore: TokenStore; readonly children: ReactNode }

export const SessionProvider = ({ tokenStore, children }: Props) => {
  const { client } = useApiRuntime()
  const [token, setToken] = useState<string | null>(() => tokenStore.get())
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    if (token === null) return
    let cancelled = false
    void client.getSession().then((response) => {
      if (cancelled) return
      if (!response.ok && response.error.code === 'UNAUTHENTICATED') {
        tokenStore.clear()
        setToken(null)
        return
      }
      setLoaded({ client, token, response })
    })
    return () => {
      cancelled = true
    }
  }, [client, token, tokenStore])

  const state = deriveState(client, token, loaded)

  const login = useCallback(
    (idToken: string) => {
      tokenStore.set(idToken)
      setToken(idToken)
    },
    [tokenStore],
  )
  const logout = useCallback(() => {
    tokenStore.clear()
    setToken(null)
  }, [tokenStore])
  const applyPlayer = useCallback((player: PrivatePlayer) => {
    setLoaded((current) =>
      current !== null && current.response.ok
        ? { ...current, response: { ok: true, data: { ...current.response.data, player } } }
        : current,
    )
  }, [])

  const value = useMemo<SessionContextValue>(
    () => ({ state, login, logout, applyPlayer }),
    [state, login, logout, applyPlayer],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
