import { screen, within } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Home', () => {
  it('shows the championship name, its dates with circuit and maps link', async () => {
    renderApp('/')

    expect(await screen.findByRole('heading', { name: 'Campeonato de Primavera' })).toBeInTheDocument()
    expect(screen.getByText(/2030-03-08/)).toBeInTheDocument()
    expect(screen.getByText(/2030-03-15/)).toBeInTheDocument()
    expect(screen.getByText(/Circuito: Monza/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Ver en Maps' })[0]).toHaveAttribute(
      'href',
      expect.stringContaining('maps.google.com'),
    )
  })

  it('counts down to the start of the first date', async () => {
    renderApp('/')

    expect(await screen.findByLabelText('Cuenta atrás')).toHaveTextContent('Empieza en 7d 8h 0m 0s')
  })

  it('lists registered players with alias and real name and the total count', async () => {
    renderApp('/')

    const list = await screen.findByRole('region', { name: 'Inscritos' })
    expect(within(list).getByRole('heading', { name: 'Inscritos (3)' })).toBeInTheDocument()
    expect(within(list).getByText(/Rayo/)).toHaveTextContent('Rayo (Bruno Pérez)')
    expect(within(list).getByText('Carla Gómez')).toBeInTheDocument()
  })

  it('never shows payment status or emails to a visitor', async () => {
    renderApp('/')

    await screen.findByRole('region', { name: 'Inscritos' })
    expect(screen.queryByText(/Pagado|Pendiente/)).not.toBeInTheDocument()
    expect(screen.queryByText(/@example\.com/)).not.toBeInTheDocument()
  })

  it('offers the registration button', async () => {
    renderApp('/')

    expect(await screen.findByRole('link', { name: 'Inscribirse' })).toHaveAttribute('href', '/inscripcion')
  })

  it('shows the own payment status to a logged registered player', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Bruno Pérez')

    expect(await screen.findByText('Pagado')).toBeInTheDocument()
  })

  it('shows a message when the API reports no championship', async () => {
    vi.stubGlobal(
      'fetch',
      async () => new Response(JSON.stringify({ ok: true, data: { championship: null, registeredPlayers: [], live: null } })),
    )
    renderApp('/', testEnvironment({ config: { mode: 'http', apiUrl: 'https://api.test', apiUrlTest: '', googleClientId: 'cid' } }))

    expect(await screen.findByText('Todavía no hay un próximo campeonato.')).toBeInTheDocument()
    vi.unstubAllGlobals()
  })
})
