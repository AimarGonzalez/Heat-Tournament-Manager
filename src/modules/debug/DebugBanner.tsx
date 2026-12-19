import { Alert } from 'react-bootstrap'
import { useDebug } from './debugContext'

export const DebugBanner = () => {
  const { debug } = useDebug()
  if (!debug) return null
  return (
    <Alert variant="warning" className="text-center mb-0 rounded-0" role="status">
      Modo debug: datos de prueba
    </Alert>
  )
}
