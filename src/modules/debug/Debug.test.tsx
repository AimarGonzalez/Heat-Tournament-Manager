import { cleanup, screen } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Debug mode', () => {
  it('hides the toggle from visitors and non-admin players', async () => {
    const { user } = renderApp('/')
    expect(screen.queryByRole('switch', { name: 'Modo debug' })).not.toBeInTheDocument()

    await loginAs(user, 'Bruno Pérez')
    await screen.findByText('Hola, Rayo')

    expect(screen.queryByRole('switch', { name: 'Modo debug' })).not.toBeInTheDocument()
  })

  it('lets an admin switch to test data with a permanent warning banner', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')
    await screen.findByRole('heading', { name: 'Campeonato de Primavera' })

    await user.click(await screen.findByRole('switch', { name: 'Modo debug' }))

    expect(await screen.findByRole('heading', { name: 'Campeonato de PRUEBAS' })).toBeInTheDocument()
    expect(screen.getByText('Modo debug: datos de prueba')).toBeInTheDocument()
    expect(screen.getByText('Hola, Ana Admin')).toBeInTheDocument()
  })

  it('goes back to real data and removes the banner when switched off', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')
    const toggle = await screen.findByRole('switch', { name: 'Modo debug' })
    await user.click(toggle)
    await screen.findByRole('heading', { name: 'Campeonato de PRUEBAS' })

    await user.click(screen.getByRole('switch', { name: 'Modo debug' }))

    expect(await screen.findByRole('heading', { name: 'Campeonato de Primavera' })).toBeInTheDocument()
    expect(screen.queryByText('Modo debug: datos de prueba')).not.toBeInTheDocument()
  })

  it('remembers the debug mode between visits for a logged admin', async () => {
    const first = renderApp('/')
    await loginAs(first.user, 'Ana Admin (admin)')
    await first.user.click(await screen.findByRole('switch', { name: 'Modo debug' }))
    await screen.findByText('Modo debug: datos de prueba')
    cleanup()

    renderApp('/', testEnvironment())

    expect(await screen.findByText('Modo debug: datos de prueba')).toBeInTheDocument()
  })

  it('turns the debug mode off when there is no session', async () => {
    window.localStorage.setItem('heat.debug', 'true')

    renderApp('/', testEnvironment())

    expect(await screen.findByRole('heading', { name: 'Campeonato de Primavera' })).toBeInTheDocument()
    expect(screen.queryByText('Modo debug: datos de prueba')).not.toBeInTheDocument()
    expect(window.localStorage.getItem('heat.debug')).toBeNull()
  })

  it('turns the debug mode off when the admin logs out', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')
    await user.click(await screen.findByRole('switch', { name: 'Modo debug' }))
    await screen.findByText('Modo debug: datos de prueba')

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    await screen.findByRole('heading', { name: 'Campeonato de Primavera' })
    expect(screen.queryByText('Modo debug: datos de prueba')).not.toBeInTheDocument()
  })
})
