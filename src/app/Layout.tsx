import { Container } from 'react-bootstrap'
import { Outlet } from 'react-router-dom'
import { DebugBanner } from '../modules/debug'
import { HomeProvider } from '../modules/live'
import { Navigation } from './Navigation'

export const Layout = () => (
  <HomeProvider>
    <div className="app-shell">
      <DebugBanner />
      <Navigation />
      <Container className="bg-white bg-opacity-75 rounded p-3">
        <Outlet />
      </Container>
    </div>
  </HomeProvider>
)
