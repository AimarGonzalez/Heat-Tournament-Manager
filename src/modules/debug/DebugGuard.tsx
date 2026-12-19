import { useEffect } from 'react'
import { useApiRuntime } from '../../api'
import { useSession } from '../identity'
import { useDebug } from './debugContext'

export const DebugGuard = () => {
  const { state } = useSession()
  const { debug, setDebug } = useDebug()
  const { login } = useApiRuntime()
  const anonymous = state.status === 'anonymous' && login.kind !== 'mock'

  useEffect(() => {
    if (debug && anonymous) setDebug(false)
  }, [debug, anonymous, setDebug])

  return null
}
