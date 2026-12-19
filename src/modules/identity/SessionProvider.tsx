import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { ApiClient } from '@shared/api/client'
import type { ApiResponse, GetSessionResponse, PrivatePlayer } from '@shared/api/contract'
import { useApiRuntime } from '../../api'
import { SessionContext } from './sessionContext'
import type { SessionContextValue, SessionState, Welcome } from './sessionContext'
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

const firstName = (displayName: string): string => displayName.trim().split(/\s+/)[0] ?? displayName

type Props = { readonly tokenStore: TokenStore; readonly children: ReactNode }

export const SessionProvider = ({ tokenStore, children }: Props) => {
  const { client } = useApiRuntime()
  const [token, setToken] = useState<string | null>(() => tokenStore.get())
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [welcome, setWelcome] = useState<Welcome | null>(null)
  const welcomePending = useRef(false)

  useEffect(() => {
    if (token === null) return
    let cancelled = false
    void client.getSession().then((response) => {
      if (cancelled) return
      if (!response.ok && response.error.code === 'UNAUTHENTICATED') {
        welcomePending.current = false
        tokenStore.clear()
        setToken(null)
        return
      }
      setLoaded({ client, token, response })
      if (welcomePending.current) {
        welcomePending.current = false
        if (response.ok) {
          const name = firstName(response.data.player.displayName)
          setWelcome((current) => ({ id: (current?.id ?? 0) + 1, name }))
        }
      }
    })
    return () => {
      cancelled = true
    }
  }, [client, token, tokenStore])

  const state = deriveState(client, token, loaded)

  const login = useCallback(
    (idToken: string) => {
      welcomePending.current = tokenStore.get() !== idToken
      tokenStore.set(idToken)
      setToken(idToken)
    },
    [tokenStore],
  )
  const logout = useCallback(() => {
    welcomePending.current = false
    tokenStore.clear()
    setToken(null)
  }, [tokenStore])
  const dismissWelcome = useCallback(() => setWelcome(null), [])
  const applyPlayer = useCallback((player: PrivatePlayer) => {
    setLoaded((current) =>
      current !== null && current.response.ok
        ? { ...current, response: { ok: true, data: { ...current.response.data, player } } }
        : current,
    )
  }, [])

  const value = useMemo<SessionContextValue>(
    () => ({ state, welcome, dismissWelcome, login, logout, applyPlayer }),
    [state, welcome, dismissWelcome, login, logout, applyPlayer],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
