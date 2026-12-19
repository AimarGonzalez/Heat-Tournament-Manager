import { Alert } from 'react-bootstrap'
import { LoginControl } from '../identity'

export const LoginPrompt = () => (
  <Alert variant="info" className="d-flex align-items-center gap-3 flex-wrap">
    <span>Inicia sesión para continuar.</span>
    <LoginControl />
  </Alert>
)
