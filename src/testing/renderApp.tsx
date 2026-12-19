import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AppProviders } from '../app/AppProviders'
import type { AppEnvironment } from '../app/AppProviders'
import { AppRoutes } from '../app/AppRoutes'

export const FIXED_NOW = new Date('2030-03-01T10:00:00')

export const testEnvironment = (overrides: Partial<AppEnvironment> = {}): AppEnvironment => ({
  config: { mode: 'mock', apiUrl: '', apiUrlTest: '', googleClientId: '' },
  now: () => FIXED_NOW,
  localStorage: window.localStorage,
  sessionStorage: window.sessionStorage,
  ...overrides,
})

export type User = ReturnType<typeof userEvent.setup>

export const renderApp = (route = '/', environment: AppEnvironment = testEnvironment()) => {
  const user = userEvent.setup()
  render(
    <AppProviders environment={environment}>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  )
  return { user }
}

export const loginAs = async (user: User, label: string) => {
  const [picker] = await screen.findAllByRole('combobox', { name: 'Entrar como…' })
  await user.selectOptions(picker, label)
}
