import { Container } from 'react-bootstrap'
import { Outlet } from 'react-router-dom'
import background from '../assets/background/background-track.jpg'
import { DebugBanner } from '../modules/debug'
import { Navigation } from './Navigation'

export const Layout = () => (
  <div style={{ backgroundImage: `url(${background})` }} className="app-shell">
    <DebugBanner />
    <Navigation />
    <Container className="bg-white bg-opacity-75 rounded p-3">
      <Outlet />
    </Container>
  </div>
)
