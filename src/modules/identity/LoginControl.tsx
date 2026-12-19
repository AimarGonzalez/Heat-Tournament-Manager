import { useCallback } from 'react'
import { useApiRuntime } from '../../api'
import { realGisAdapter } from './gisAdapter'
import type { GisAdapter } from './gisAdapter'
import { GoogleSignInButton } from './GoogleSignInButton'
import { MockLoginPicker } from './MockLoginPicker'
import { useSession } from './sessionContext'

type Props = { readonly gisAdapter?: GisAdapter; readonly onLogin?: () => void }

export const LoginControl = ({ gisAdapter = realGisAdapter, onLogin }: Props) => {
  const { login: method } = useApiRuntime()
  const { login } = useSession()
  const handleCredential = useCallback(
    (idToken: string) => {
      login(idToken)
      onLogin?.()
    },
    [login, onLogin],
  )
  return method.kind === 'mock' ? (
    <MockLoginPicker users={method.users} onSelect={handleCredential} />
  ) : (
    <GoogleSignInButton clientId={method.clientId} adapter={gisAdapter} onCredential={handleCredential} />
  )
}
