import { useState } from 'react'
import { HashRouter } from 'react-router-dom'
import { AppProviders } from './AppProviders'
import type { AppEnvironment } from './AppProviders'
import { AppRoutes } from './AppRoutes'
import { browserEnvironment } from './environment'

type Props = { readonly environment?: AppEnvironment }

export const App = ({ environment }: Props) => {
  const [resolved] = useState(() => environment ?? browserEnvironment())
  return (
    <AppProviders environment={resolved}>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProviders>
  )
}
