import { useEffect } from 'react'
import { useSession } from '../identity'
import { useDebug } from './debugContext'

export const DebugGuard = () => {
  const { state } = useSession()
  const { debug, setDebug } = useDebug()
  const anonymous = state.status === 'anonymous'

  useEffect(() => {
    if (debug && anonymous) setDebug(false)
  }, [debug, anonymous, setDebug])

  return null
}
