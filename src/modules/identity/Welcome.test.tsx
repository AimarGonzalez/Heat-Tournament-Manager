import { act, cleanup, screen, waitFor } from '@testing-library/react'
import { createManualScheduler } from '../../testing/manualScheduler'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Welcome after login', () => {
  it('closes the navigation menu and resets the picker when a user is chosen', async () => {
    const { user } = renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Toggle navigation' }))
    await waitFor(() => expect(document.getElementById('main-nav')).toHaveClass('show'))

    await loginAs(user, 'Bruno Pérez')

    await waitFor(() => expect(document.getElementById('main-nav')).not.toHaveClass('show'))
  })

  it('shows the first name in a toast, then slides it away on a timer', async () => {
    const manual = createManualScheduler()
    const { user } = renderApp('/', testEnvironment({ scheduler: manual.scheduler }))

    await loginAs(user, 'Ana Admin (admin)')

    const toast = await screen.findByText('Bienvenida Ana')
    expect(toast).toHaveClass('welcome-toast')
    expect(toast).not.toHaveClass('welcome-toast-leaving')

    act(() => manual.tick())
    expect(screen.getByText('Bienvenida Ana')).toHaveClass('welcome-toast-leaving')

    act(() => manual.tick())
    expect(screen.queryByText('Bienvenida Ana')).not.toBeInTheDocument()
  })

  it('does not show it when a stored session is restored', async () => {
    const first = renderApp('/')
    await loginAs(first.user, 'Ana Admin (admin)')
    await screen.findByText('Hola, Ana Admin')
    cleanup()

    renderApp('/', testEnvironment())

    expect(await screen.findByText('Hola, Ana Admin')).toBeInTheDocument()
    expect(screen.queryByText('Bienvenida Ana')).not.toBeInTheDocument()
  })
})
