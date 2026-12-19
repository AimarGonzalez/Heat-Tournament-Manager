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
    await screen.findByRole('heading', { name: 'Campeonato de Primavera' })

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
