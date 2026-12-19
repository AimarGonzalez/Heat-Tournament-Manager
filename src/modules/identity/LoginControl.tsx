import { useApiRuntime } from '../../api'
import { realGisAdapter } from './gisAdapter'
import type { GisAdapter } from './gisAdapter'
import { GoogleSignInButton } from './GoogleSignInButton'
import { MockLoginPicker } from './MockLoginPicker'
import { useSession } from './sessionContext'

type Props = { readonly gisAdapter?: GisAdapter }

export const LoginControl = ({ gisAdapter = realGisAdapter }: Props) => {
  const { login: method } = useApiRuntime()
  const { login } = useSession()
  return method.kind === 'mock' ? (
    <MockLoginPicker users={method.users} onSelect={login} />
  ) : (
    <GoogleSignInButton clientId={method.clientId} adapter={gisAdapter} onCredential={login} />
  )
}
