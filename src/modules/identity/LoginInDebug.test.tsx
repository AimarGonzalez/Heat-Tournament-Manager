import { screen } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Login in debug mock mode', () => {
  beforeEach(() => window.localStorage.setItem('heat.debug', 'true'))

  it('lets a non-admin player in without the sign-in rejection', async () => {
    const { user } = renderApp('/', testEnvironment())
    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()

    await loginAs(user, 'Tester Uno')

    expect(await screen.findByText('Hola, Probador')).toBeInTheDocument()
    expect(screen.queryByText('Debes iniciar sesión')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Campeonato de PRUEBAS' })).toBeInTheDocument()
  })

  it('lets an admin in and shows the test championship without refocusing the page', async () => {
    const { user } = renderApp('/', testEnvironment())
    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()

    await loginAs(user, 'Ana Admin (admin)')

    expect(await screen.findByText('Hola, Ana Admin')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Campeonato de PRUEBAS' })).toBeInTheDocument()
    expect(screen.queryByText(/Debes ser administrador/)).not.toBeInTheDocument()
    expect(screen.queryByText('Debes iniciar sesión')).not.toBeInTheDocument()
  })

  it('shows the home without a session', async () => {
    renderApp('/', testEnvironment())

    expect(await screen.findByRole('heading', { name: 'Campeonato de PRUEBAS' })).toBeInTheDocument()
    expect(screen.queryByText('Debes iniciar sesión')).not.toBeInTheDocument()
  })
})
