import { Form } from 'react-bootstrap'
import { sessionOf, useSession } from '../identity'
import { useDebug } from './debugContext'

export const DebugToggle = () => {
  const { state } = useSession()
  const { debug, setDebug } = useDebug()
  if (!sessionOf(state)?.isAdmin) return null
  return (
    <Form.Check
      type="switch"
      role="switch"
      id="debug-toggle"
      label="Modo debug"
      className="text-light mb-0"
      checked={debug}
      onChange={(event) => setDebug(event.target.checked)}
    />
  )
}
