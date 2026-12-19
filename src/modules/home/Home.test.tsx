import { screen, within } from '@testing-library/react'
import { dataset, withoutLive } from '../../testing/datasets'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Home', () => {
  const upcoming = () => testEnvironment({ dataset: withoutLive(dataset()) })

  it('shows the championship name, its dates with circuit and maps link', async () => {
    renderApp('/', upcoming())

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
    renderApp('/', upcoming())

    expect(await screen.findByLabelText('Cuenta atrás')).toHaveTextContent('Empieza en 7d 8h 0m 0s')
  })

  it('lists registered players with alias and real name and the total count', async () => {
    renderApp('/', upcoming())

    const list = await screen.findByRole('region', { name: 'Inscritos' })
    expect(within(list).getByRole('heading', { name: 'Inscritos (3)' })).toBeInTheDocument()
    expect(within(list).getByText(/Rayo/)).toHaveTextContent('Rayo (Bruno Pérez)')
    expect(within(list).getByText('Carla Gómez')).toBeInTheDocument()
  })

  it('never shows payment status or emails to a visitor', async () => {
    renderApp('/', upcoming())

    await screen.findByRole('region', { name: 'Inscritos' })
    expect(screen.queryByText(/Pagado|Pendiente/)).not.toBeInTheDocument()
    expect(screen.queryByText(/@example\.com/)).not.toBeInTheDocument()
  })

  it('offers the registration button', async () => {
    renderApp('/', upcoming())

    expect(await screen.findByRole('link', { name: 'Inscribirse' })).toHaveAttribute('href', '/inscripcion')
  })

  it('shows the own payment status to a logged registered player', async () => {
    const { user } = renderApp('/', upcoming())
    await loginAs(user, 'Bruno Pérez')

    expect(await screen.findByText('Pagado')).toBeInTheDocument()
  })

  describe('while a championship is in progress', () => {
    it('shows only the live championship, not the upcoming section nor the inscription button', async () => {
      renderApp('/')

      expect(await screen.findByRole('region', { name: 'Campeonato en curso' })).toBeInTheDocument()
      expect(screen.queryByRole('region', { name: 'Próximo campeonato' })).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Inscribirse' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Campeonato de Primavera' })).not.toBeInTheDocument()
    })
  })

  it('shows a message when the API reports no championship', async () => {
    vi.stubGlobal(
      'fetch',
      async () => new Response(JSON.stringify({ ok: true, data: { championship: null, registeredPlayers: [], live: null, lastFinished: null } })),
    )
    renderApp('/', testEnvironment({ config: { mode: 'http', apiUrl: 'https://api.test', apiUrlTest: '', googleClientId: 'cid' } }))

    expect(await screen.findByText('Todavía no hay un próximo campeonato.')).toBeInTheDocument()
    vi.unstubAllGlobals()
  })

  describe('when the championship has ended and there is no next one', () => {
    const endedWithoutNext = () => {
      const source = dataset()
      return {
        ...source,
        championships: source.championships
          .filter((c) => c.championshipId !== 'C0001')
          .map((c) => (c.status === 'in_progress' ? { ...c, status: 'closed' as const, closedAt: '2030-03-01T09:00:00.000Z' } : c)),
      }
    }

    it('shows the final standings of the last finished championship', async () => {
      renderApp('/', testEnvironment({ dataset: endedWithoutNext() }))

      const standings = await screen.findByRole('region', { name: 'Clasificación final' })

      const rows = within(standings).getAllByRole('row').slice(1)
      expect(within(rows[0]!).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['1', 'Elena Sanz', '12'])
      expect(screen.getByRole('heading', { name: 'Campeonato de Invierno' })).toBeInTheDocument()
    })

    it('shows the podium with gold, silver and bronze', async () => {
      renderApp('/', testEnvironment({ dataset: endedWithoutNext() }))

      const podium = await screen.findByRole('region', { name: 'Podio' })

      expect(podium).toHaveTextContent('Oro: Elena Sanz')
      expect(podium).toHaveTextContent('Plata:')
      expect(podium).toHaveTextContent('Bronce:')
    })

    it('does not show the last championship while another one is upcoming', async () => {
      const source = dataset()
      renderApp('/', testEnvironment({ dataset: { ...source, championships: source.championships.map((c) => (c.status === 'in_progress' ? { ...c, status: 'closed' as const } : c)) } }))

      await screen.findByRole('heading', { name: 'Campeonato de Primavera' })

      expect(screen.queryByRole('region', { name: 'Podio' })).not.toBeInTheDocument()
    })
  })
})
