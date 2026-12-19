import { screen, within } from '@testing-library/react'
import { renderApp } from '../../testing/renderApp'

describe('History', () => {
  it('lists the closed championships of the current season with their podium', async () => {
    renderApp('/historial')

    const list = await screen.findByRole('list', { name: 'Campeonatos terminados' })

    expect(screen.getByLabelText('Temporada')).toHaveValue('S0001')
    const links = within(list).getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAttribute('href', '/historial/C0002')
    expect(list).toHaveTextContent('Campeonato de Otoño')
    expect(list).toHaveTextContent('Oro: Rayo, Turbo')
  })

  it('switches to an older season and shows its championships', async () => {
    const { user } = renderApp('/historial')
    await screen.findByRole('list', { name: 'Campeonatos terminados' })

    await user.selectOptions(screen.getByLabelText('Temporada'), 'Temporada 2029')

    expect(await screen.findByRole('link', { name: 'Campeonato de Verano' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Campeonato de Otoño' })).not.toBeInTheDocument()
  })

  it('opens the detail of a championship with podium and final standings', async () => {
    const { user } = renderApp('/historial')

    await user.click(await screen.findByRole('link', { name: 'Campeonato de Otoño' }))

    expect(await screen.findByRole('heading', { name: 'Campeonato de Otoño' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Podio' })).toBeInTheDocument()
    const standings = within(screen.getByRole('region', { name: 'Clasificación final' }))
    expect(standings.getAllByRole('row')).toHaveLength(9)
  })

  it('shows the API error for a championship that is not closed', async () => {
    renderApp('/historial/C0001')

    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })

  it('has a Historial link in the navigation for visitors', async () => {
    renderApp('/')

    expect(await screen.findByRole('link', { name: 'Historial' })).toHaveAttribute('href', '/historial')
  })
})
