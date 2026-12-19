import { useEffect } from 'react'
import { useSession } from '../identity'
import { useDebug } from './debugContext'

export const DebugGuard = () => {
  const { state } = useSession()
  const { debug, setDebug } = useDebug()
  const rejected = state.status === 'anonymous' && state.rejection === 'FORBIDDEN'

  useEffect(() => {
    if (debug && rejected) setDebug(false)
  }, [debug, rejected, setDebug])

  return null
}
