import { Container } from 'react-bootstrap'
import { Outlet } from 'react-router-dom'
import { DevPanel } from '../modules/debug'
import { HomeProvider } from '../modules/live'
import { ActionBarProvider, BottomStack } from '../ui'
import { Navigation } from './Navigation'

export const Layout = () => (
  <HomeProvider>
    <ActionBarProvider>
      <div className="app-shell">
        <Navigation />
        <Container className="bg-white bg-opacity-75 rounded p-3">
          <Outlet />
        </Container>
      </div>
      <BottomStack>
        <DevPanel />
      </BottomStack>
    </ActionBarProvider>
  </HomeProvider>
)
