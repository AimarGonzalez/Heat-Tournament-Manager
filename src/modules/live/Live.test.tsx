import { act, screen, within } from '@testing-library/react'
import { dataset } from '../../testing/datasets'
import { createManualScheduler } from '../../testing/manualScheduler'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Live championship on the home', () => {
  it('shows standings ordered by rank with display names and points', async () => {
    renderApp('/')

    const standings = await screen.findByRole('region', { name: 'Clasificación' })
    const rows = within(standings).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(8)
    expect(within(rows[0]!).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['1', 'Elena Sanz', '12'])
  })

  it('shows the next race with number, date and circuit', async () => {
    renderApp('/')

    const next = await screen.findByRole('region', { name: 'Siguiente carrera' })
    expect(next).toHaveTextContent('Carrera 2')
    expect(next).toHaveTextContent('2030-03-01')
    expect(next).toHaveTextContent('Circuito: Interlagos')
  })

  it('shows the tables with their seated players', async () => {
    renderApp('/')

    const tables = await screen.findByRole('region', { name: 'Mesas' })

    const second = within(tables).getByLabelText('Mesa 2')
    expect(within(second).getByText('Turbo')).toBeInTheDocument()
    expect(within(second).getByText('Chispa')).toBeInTheDocument()
    expect(within(second).queryByText('Rayo')).not.toBeInTheDocument()
  })

  it('shows each race result with position and points', async () => {
    renderApp('/')

    const table = await screen.findByRole('table', { name: 'Carrera 1 mesa 1' })
    const first = within(table).getAllByRole('row')[1]!
    expect(within(first).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['1', 'Rayo', '9'])
  })

  it('hides the upcoming championship and its inscription button while one is live', async () => {
    renderApp('/')

    expect(await screen.findByRole('heading', { name: 'Campeonato de Invierno' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Campeonato de Primavera' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Inscribirse' })).not.toBeInTheDocument()
  })

  it('shows the current cards of each player', async () => {
    renderApp('/')

    const cards = await screen.findByRole('region', { name: 'Cartas actuales' })

    expect(cards).toHaveTextContent('Rayo: Motor reforzado')
    expect(cards).toHaveTextContent('Carla Gómez: Patrocinador Aceros')
    expect(cards).not.toHaveTextContent('Neumáticos blandos')
  })

  it('asks for the home data once, shared by the navigation and the home page', async () => {
    const homeBody = { ok: true, data: { championship: null, registeredPlayers: [], live: null, lastFinished: null } }
    const fetchSpy = vi.fn(async () => new Response(JSON.stringify(homeBody)))
    vi.stubGlobal('fetch', fetchSpy)
    renderApp('/', testEnvironment({ config: { mode: 'http', apiUrl: 'https://api.test', apiUrlTest: '', googleClientId: 'cid' } }))

    await screen.findByText('Todavía no hay un próximo campeonato.')

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    vi.unstubAllGlobals()
  })

  it('refreshes the live data on every timer tick', async () => {
    const { scheduler, tick } = createManualScheduler()
    const { user, client } = renderApp('/', testEnvironment({ scheduler }))
    await loginAs(user, 'Ana Admin (admin)')
    await screen.findByRole('region', { name: 'Mesas' })
    expect(screen.queryByLabelText('Mesa 3')).not.toBeInTheDocument()

    await act(async () => {
      await client().setTableCount({ championshipId: 'C0000', tableCount: 3 })
    })
    await act(async () => tick())

    expect(await screen.findByLabelText('Mesa 3')).toBeInTheDocument()
  })

  it('shows only the upcoming championship when nothing is live', async () => {
    const ended = { ...dataset(), championships: dataset().championships.filter((c) => c.status !== 'in_progress') }
    renderApp('/', testEnvironment({ dataset: ended }))

    expect(await screen.findByRole('heading', { name: 'Campeonato de Primavera' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Campeonato en curso' })).not.toBeInTheDocument()
  })
})
