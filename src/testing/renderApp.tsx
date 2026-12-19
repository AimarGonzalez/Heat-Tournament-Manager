import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ApiClient } from '@shared/api/client'
import { useApiRuntime } from '../api'
import { AppProviders } from '../app/AppProviders'
import type { AppEnvironment } from '../app/AppProviders'
import { AppRoutes } from '../app/AppRoutes'
import type { MockDataset } from '../api/mockData'
import { FIXED_NOW } from './clock'

export { FIXED_NOW }

type EnvironmentOverrides = Partial<AppEnvironment> & { readonly dataset?: MockDataset }

export const testEnvironment = ({ dataset, ...overrides }: EnvironmentOverrides = {}): AppEnvironment => ({
  config: { mode: 'mock', apiUrl: '', apiUrlTest: '', googleClientId: '' },
  now: () => FIXED_NOW,
  localStorage: window.localStorage,
  sessionStorage: window.sessionStorage,
  random: () => 0.5,
  ...(dataset === undefined ? {} : { mockDataset: () => dataset }),
  ...overrides,
})

export type User = ReturnType<typeof userEvent.setup>

const ClientProbe = ({ onClient }: { readonly onClient: (client: ApiClient) => void }) => {
  onClient(useApiRuntime().client)
  return null
}

export const renderApp = (route = '/', environment: AppEnvironment = testEnvironment()) => {
  const user = userEvent.setup()
  let current: ApiClient | null = null
  render(
    <AppProviders environment={environment}>
      <ClientProbe onClient={(client) => (current = client)} />
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  )
  const client = (): ApiClient => {
    if (current === null) throw new Error('API client not ready')
    return current
  }
  return { user, client }
}

export const loginAs = async (user: User, label: string) => {
  const [picker] = await screen.findAllByRole('combobox', { name: 'Entrar como…' })
  await user.selectOptions(picker, label)
}
