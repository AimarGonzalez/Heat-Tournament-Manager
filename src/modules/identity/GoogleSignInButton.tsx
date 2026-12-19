import { useEffect, useRef, useState } from 'react'
import type { GisAdapter } from './gisAdapter'

type Props = {
  readonly clientId: string
  readonly adapter: GisAdapter
  readonly onCredential: (idToken: string) => void
}

export const GoogleSignInButton = ({ clientId, adapter, onCredential }: Props) => {
  const container = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (container.current === null) return
    adapter.renderButton(container.current, clientId, onCredential).catch(() => setFailed(true))
  }, [adapter, clientId, onCredential])

  return (
    <>
      <div ref={container} data-testid="google-signin" />
      {failed && <span className="text-warning small">No se pudo cargar el inicio de sesión de Google.</span>}
    </>
  )
}
