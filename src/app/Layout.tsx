import { Container, Navbar } from 'react-bootstrap'
import { Outlet } from 'react-router-dom'
import background from '../assets/background/background-track.jpg'

export const Layout = () => (
  <div style={{ backgroundImage: `url(${background})` }} className="app-shell">
    <Navbar bg="dark" variant="dark" className="mb-3">
      <Container>
        <Navbar.Brand>
          <img src={`${import.meta.env.BASE_URL}heat-icon-100.png`} alt="" width={28} height={28} className="me-2" />
          HEAT Tournament Manager
        </Navbar.Brand>
      </Container>
    </Navbar>
    <Container>
      <Outlet />
    </Container>
  </div>
)
