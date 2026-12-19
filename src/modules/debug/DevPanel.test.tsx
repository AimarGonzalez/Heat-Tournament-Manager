import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'
import { createManualScheduler } from '../../testing/manualScheduler'
import type { User } from '../../testing/renderApp'

const PANEL = 'Herramientas de desarrollo'

const enterDebugClosed = async (route = '/') => {
  const rendered = renderApp(route)
  await loginAs(rendered.user, 'Ana Admin (admin)')
  await rendered.user.click(await screen.findByRole('switch', { name: 'Modo debug' }))
  await screen.findByRole('complementary', { name: PANEL })
  return rendered
}

const enterDebug = async (route = '/') => {
  const rendered = await enterDebugClosed(route)
  await rendered.user.click(screen.getByRole('button', { name: 'Desplegar panel' }))
  return rendered
}

const pick = async (user: User, label: string) =>
  user.selectOptions(await screen.findByRole('combobox', { name: 'Escenario' }), label)

describe('DevPanel', () => {
  it('is not rendered without debug mode', async () => {
    renderApp('/')
    await screen.findByRole('heading', { name: 'Campeonato de Invierno' })

    expect(screen.queryByRole('complementary', { name: PANEL })).not.toBeInTheDocument()
  })

  it('starts closed with only the handle', async () => {
    await enterDebugClosed()

    expect(screen.getByRole('button', { name: 'Desplegar panel' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('combobox', { name: 'Escenario' })).not.toBeInTheDocument()
  })

  it('opens and closes with a tap on the handle', async () => {
    const { user } = await enterDebugClosed()

    await user.click(screen.getByRole('button', { name: 'Desplegar panel' }))
    expect(screen.getByRole('combobox', { name: 'Escenario' })).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: PANEL })).toHaveClass('dev-panel-open')

    await user.click(screen.getByRole('button', { name: 'Plegar panel' }))
    expect(screen.queryByRole('combobox', { name: 'Escenario' })).not.toBeInTheDocument()
  })

  it('opens and closes with the keyboard', async () => {
    const { user } = await enterDebugClosed()
    screen.getByRole('button', { name: 'Desplegar panel' }).focus()

    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'Plegar panel' })).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: 'Desplegar panel' })).toHaveAttribute('aria-expanded', 'false')

    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('button', { name: 'Plegar panel' })).toBeInTheDocument()
  })

  it('opens by dragging the handle up and closes by dragging it down', async () => {
    await enterDebugClosed()
    const handle = () => screen.getByRole('button', { name: /panel$/ })

    fireEvent.pointerDown(handle(), { clientY: 600, pointerId: 1 })
    fireEvent.pointerUp(handle(), { clientY: 520, pointerId: 1 })
    fireEvent.click(handle())
    expect(handle()).toHaveAttribute('aria-expanded', 'true')

    fireEvent.pointerDown(handle(), { clientY: 500, pointerId: 1 })
    fireEvent.pointerUp(handle(), { clientY: 590, pointerId: 1 })
    fireEvent.click(handle())
    expect(handle()).toHaveAttribute('aria-expanded', 'false')
  })

  it('has no title, show/hide button or simulated notice', async () => {
    const { user } = await enterDebug()
    await pick(user, 'Sin campeonato')
    await screen.findByText('Todavía no hay un próximo campeonato.')

    expect(screen.queryByText(/Panel de desarrollador/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Escenario simulado/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^(Mostrar|Ocultar)$/ })).not.toBeInTheDocument()
  })

  it('steps through the scenarios with the arrows and disables them at the ends', async () => {
    const { user } = await enterDebug()
    const previous = () => screen.getByRole('button', { name: 'Escenario anterior' })
    const next = () => screen.getByRole('button', { name: 'Escenario siguiente' })
    const select = () => screen.getByRole('combobox', { name: 'Escenario' })

    expect(previous()).toBeDisabled()
    await user.click(next())
    expect(select()).toHaveValue('none')
    await user.click(next())
    expect(select()).toHaveValue('upcoming')
    await user.click(previous())
    expect(select()).toHaveValue('none')
    await user.click(previous())
    expect(select()).toHaveValue('real')
    expect(previous()).toBeDisabled()

    await user.click(next())
    await user.click(next())
    await user.click(next())
    await user.click(next())
    expect(select()).toHaveValue('finished')
    expect(next()).toBeDisabled()
  })

  it('lists the real option and every home scenario', async () => {
    await enterDebug()

    const select = await screen.findByRole('combobox', { name: 'Escenario' })
    const options = Array.from(select.querySelectorAll('option')).map((option) => option.textContent)

    expect(options).toEqual(['Real (API)', 'Sin campeonato', 'Próximo campeonato', 'En curso', 'Terminado'])
  })

  it('shows the empty message in a view without scenarios', async () => {
    await enterDebug('/historial')

    expect(screen.getByText('Sin escenarios en esta vista')).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Escenario' })).not.toBeInTheDocument()
  })

  it('forces "Sin campeonato" on the home', async () => {
    const { user } = await enterDebug()

    await pick(user, 'Sin campeonato')

    expect(await screen.findByText('Todavía no hay un próximo campeonato.')).toBeInTheDocument()
  })

  it('forces "Próximo campeonato"', async () => {
    const { user } = await enterDebug()

    await pick(user, 'Próximo campeonato')

    expect(await screen.findByRole('region', { name: 'Próximo campeonato' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Campeonato en curso' })).not.toBeInTheDocument()
  })

  it('forces "Terminado"', async () => {
    const { user } = await enterDebug()

    await pick(user, 'Terminado')

    expect(await screen.findByRole('region', { name: 'Clasificación final' })).toBeInTheDocument()
  })

  it('goes back to the API data with "Real (API)"', async () => {
    const { user } = await enterDebug()
    await pick(user, 'Sin campeonato')
    await screen.findByText('Todavía no hay un próximo campeonato.')

    await pick(user, 'Real (API)')

    expect(await screen.findByRole('heading', { name: 'Campeonato de PRUEBAS' })).toBeInTheDocument()
  })

  it('remembers the scenario in sessionStorage', async () => {
    const { user } = await enterDebug()

    await pick(user, 'En curso')

    expect(window.sessionStorage.getItem('heat.scenario')).toBe('live')
  })

  it('restores the scenario on a later visit of the same session', async () => {
    const first = await enterDebug()
    await pick(first.user, 'Sin campeonato')
    await screen.findByText('Todavía no hay un próximo campeonato.')
    cleanup()

    renderApp('/', testEnvironment())

    expect(await screen.findByText('Todavía no hay un próximo campeonato.')).toBeInTheDocument()
  })

  it('drops the scenario when debug is turned off', async () => {
    const { user } = await enterDebug()
    await pick(user, 'Sin campeonato')
    await screen.findByText('Todavía no hay un próximo campeonato.')

    await user.click(screen.getByRole('switch', { name: 'Modo debug' }))

    expect(await screen.findByRole('heading', { name: 'Campeonato de Invierno' })).toBeInTheDocument()
    expect(window.sessionStorage.getItem('heat.scenario')).toBeNull()
  })

  it('ignores the API data and stops polling while a scenario is active', async () => {
    const manual = createManualScheduler()
    const rendered = renderApp('/', testEnvironment({ scheduler: manual.scheduler }))
    await loginAs(rendered.user, 'Ana Admin (admin)')
    await rendered.user.click(await screen.findByRole('switch', { name: 'Modo debug' }))
    await rendered.user.click(await screen.findByRole('button', { name: 'Desplegar panel' }))
    await pick(rendered.user, 'Sin campeonato')
    await screen.findByText('Todavía no hay un próximo campeonato.')
    const getHome = vi.spyOn(rendered.client(), 'getHome')

    act(() => manual.tick())

    expect(getHome).not.toHaveBeenCalled()
    expect(screen.queryByRole('heading', { name: 'Campeonato de PRUEBAS' })).not.toBeInTheDocument()
  })

  it('drops an unknown stored scenario id', async () => {
    window.sessionStorage.setItem('heat.scenario', 'gone')
    await enterDebug()

    expect(window.sessionStorage.getItem('heat.scenario')).toBeNull()
  })

  it('keeps the scenario after logout in mock mode', async () => {
    const { user } = await enterDebug()
    await pick(user, 'Sin campeonato')
    await screen.findByText('Todavía no hay un próximo campeonato.')

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByText('Todavía no hay un próximo campeonato.')).toBeInTheDocument()
    expect(window.sessionStorage.getItem('heat.scenario')).toBe('none')
  })

  describe('space reservation', () => {
    afterEach(() => vi.restoreAllMocks())

    it('reserves the bottom stack height at the bottom of the page', async () => {
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(72)
      await enterDebug()

      expect(document.body.style.paddingBottom).toBe('72px')
      expect(screen.getByRole('complementary', { name: PANEL }).parentElement).toHaveClass('bottom-stack')
    })

    it('releases the space on unmount', async () => {
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(72)
      await enterDebug()

      cleanup()

      expect(document.body.style.paddingBottom).toBe('')
    })
  })
})
