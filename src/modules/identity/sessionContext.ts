import { createContext, useContext } from 'react'
import type { ErrorCode, GetSessionResponse, PrivatePlayer } from '@shared/api/contract'

export type SessionState =
  | { readonly status: 'loading' }
  | { readonly status: 'anonymous'; readonly rejection: ErrorCode | null }
  | { readonly status: 'authenticated'; readonly session: GetSessionResponse }

export type Welcome = { readonly id: number; readonly name: string }

export type SessionContextValue = {
  readonly state: SessionState
  readonly welcome: Welcome | null
  readonly dismissWelcome: () => void
  readonly login: (idToken: string) => void
  readonly logout: () => void
  readonly applyPlayer: (player: PrivatePlayer) => void
}

export const SessionContext = createContext<SessionContextValue | null>(null)

export const useSession = (): SessionContextValue => {
  const value = useContext(SessionContext)
  if (value === null) throw new Error('useSession must be used inside SessionProvider')
  return value
}

export const sessionOf = (state: SessionState): GetSessionResponse | null =>
  state.status === 'authenticated' ? state.session : null
