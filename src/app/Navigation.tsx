import { useState } from 'react'
import { Button, Container, Nav, Navbar } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useApiRuntime } from '../api'
import { DebugToggle } from '../modules/debug'
import { useHasLive } from '../modules/live'
import { LoginControl, WelcomeToast, sessionOf, useSession } from '../modules/identity'

export const Navigation = () => {
  const { state, logout } = useSession()
  const session = sessionOf(state)
  const hasLive = useHasLive()
  const { login } = useApiRuntime()
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="navbar-wrapper mb-3">
      <Navbar bg="dark" variant="dark" expand="md" expanded={expanded} onToggle={setExpanded}>
        <Container>
          <Navbar.Brand as={Link} to="/">
            <img src={`${import.meta.env.BASE_URL}heat-icon-100.png`} alt="" width={28} height={28} className="me-2" />
            HEAT Tournament Manager
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-nav" />
          <Navbar.Collapse id="main-nav">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/">
                Inicio
              </Nav.Link>
              {session !== null && (
                <Nav.Link as={Link} to="/perfil">
                  Perfil
                </Nav.Link>
              )}
              {session !== null && hasLive && (
                <Nav.Link as={Link} to="/resultados">
                  Resultados
                </Nav.Link>
              )}
              <Nav.Link as={Link} to="/trofeos">
                Trofeos
              </Nav.Link>
              <Nav.Link as={Link} to="/historial">
                Historial
              </Nav.Link>
              {session?.isAdmin === true && (
                <Nav.Link as={Link} to="/mesas">
                  Mesas
                </Nav.Link>
              )}
              {session?.isAdmin === true && (
                <Nav.Link as={Link} to="/admin">
                  Admin
                </Nav.Link>
              )}
            </Nav>
            <div className="d-flex align-items-center gap-3">
              <DebugToggle />
              {session !== null && login.kind === 'mock' && <LoginControl onLogin={() => setExpanded(false)} />}
              {session !== null ? (
                <>
                  <span className="text-light">Hola, {session.player.displayName}</span>
                  <Button size="sm" variant="outline-light" onClick={logout}>
                    Cerrar sesión
                  </Button>
                </>
              ) : (
                state.status === 'anonymous' && <LoginControl onLogin={() => setExpanded(false)} />
              )}
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <WelcomeToast />
    </div>
  )
}
