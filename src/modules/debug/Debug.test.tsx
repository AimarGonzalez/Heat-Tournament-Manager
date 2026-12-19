import { cleanup, screen } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Debug mode', () => {
  it('shows the toggle in mock mode to visitors and non-admin players', async () => {
    const { user } = renderApp('/')
    expect(screen.getByRole('switch', { name: 'Modo debug' })).toBeInTheDocument()

    await loginAs(user, 'Bruno Pérez')
    await screen.findByText('Hola, Rayo')

    expect(screen.getByRole('switch', { name: 'Modo debug' })).toBeInTheDocument()
  })

  it('lets an admin switch to test data with a permanent warning banner', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')
    await screen.findByRole('heading', { name: 'Campeonato de Invierno' })

    await user.click(await screen.findByRole('switch', { name: 'Modo debug' }))

    expect(await screen.findByRole('heading', { name: 'Campeonato de PRUEBAS' })).toBeInTheDocument()
    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()
    expect(screen.getByText('Hola, Ana Admin')).toBeInTheDocument()
  })

  it('goes back to real data and removes the banner when switched off', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')
    const toggle = await screen.findByRole('switch', { name: 'Modo debug' })
    await user.click(toggle)
    await screen.findByRole('heading', { name: 'Campeonato de PRUEBAS' })

    await user.click(screen.getByRole('switch', { name: 'Modo debug' }))

    expect(await screen.findByRole('heading', { name: 'Campeonato de Invierno' })).toBeInTheDocument()
    expect(await screen.findByRole('switch', { name: 'Modo debug' })).not.toBeChecked()
  })

  it('remembers the debug mode between visits for a logged admin', async () => {
    const first = renderApp('/')
    await loginAs(first.user, 'Ana Admin (admin)')
    await first.user.click(await screen.findByRole('switch', { name: 'Modo debug' }))
    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()
    cleanup()

    renderApp('/', testEnvironment())

    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()
  })

  it('keeps the debug mode on without a session in mock mode', async () => {
    window.localStorage.setItem('heat.debug', 'true')

    renderApp('/', testEnvironment())

    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()
    expect(window.localStorage.getItem('heat.debug')).toBe('true')
  })

  it('keeps the debug mode on when the player logs out in mock mode', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')
    await user.click(await screen.findByRole('switch', { name: 'Modo debug' }))
    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()
    expect(await screen.findByRole('switch', { name: 'Modo debug' })).toBeChecked()
  })
})

describe('Debug tools', () => {
  const inDebugAsAdmin = async () => {
    const rendered = renderApp('/')
    await loginAs(rendered.user, 'Ana Admin (admin)')
    await rendered.user.click(await screen.findByRole('switch', { name: 'Modo debug' }))
    await screen.findByRole('heading', { name: 'Campeonato de PRUEBAS' })
    return rendered
  }

  it('is hidden outside debug mode', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')
    await screen.findByRole('heading', { name: 'Campeonato de Invierno' })

    expect(screen.queryByRole('button', { name: 'Generar campeonato de prueba' })).not.toBeInTheDocument()
  })

  it('generates a test championship with players and shows it on the home', async () => {
    const { user } = await inDebugAsAdmin()
    const count = await screen.findByLabelText('Número de jugadores')

    await user.clear(count)
    await user.type(count, '6')
    await user.click(screen.getByRole('button', { name: 'Generar campeonato de prueba' }))

    expect(await screen.findByText(/Campeonato de prueba generado/)).toBeInTheDocument()
  })

  it('generates a live championship with results when asked to fill them', async () => {
    const { user } = await inDebugAsAdmin()

    await user.click(await screen.findByLabelText('Rellenar resultados'))
    await user.click(screen.getByRole('button', { name: 'Generar campeonato de prueba' }))

    expect(await screen.findByRole('region', { name: 'Campeonato en curso' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Resultados por carrera' })).toHaveTextContent('Carrera 3')
  })
})
