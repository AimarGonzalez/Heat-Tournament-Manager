import { screen, within } from '@testing-library/react'
import { renderApp } from '../../testing/renderApp'

const rowTexts = (table: HTMLElement): readonly string[][] =>
  within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent ?? ''))

describe('Trophies', () => {
  it('shows the trophy room of the current season to a visitor', async () => {
    renderApp('/trofeos')

    const table = await screen.findByRole('table', { name: 'Sala de trofeos' })

    expect(screen.getByLabelText('Temporada')).toHaveValue('S0001')
    expect(rowTexts(table)[0]).toEqual(['Rayo', '1', '0', '0', '9'])
  })

  it('lists every gold medallist of the season', async () => {
    renderApp('/trofeos')

    const table = await screen.findByRole('table', { name: 'Sala de trofeos' })

    const golds = rowTexts(table).filter((cells) => cells[1] !== '0')
    expect(golds.map((cells) => cells[0])).toEqual(['Rayo', 'Turbo'])
  })

  it('switches to an older season with its own champions', async () => {
    const { user } = renderApp('/trofeos')
    await screen.findByRole('table', { name: 'Sala de trofeos' })

    await user.selectOptions(screen.getByLabelText('Temporada'), 'Temporada 2029')

    expect(await screen.findByDisplayValue('Temporada 2029')).toBeInTheDocument()
    const table = await screen.findByRole('table', { name: 'Sala de trofeos' })
    expect(rowTexts(table)[0]).toEqual(['Elena Sanz', '1', '0', '0', '9'])
  })

  it('has a Trofeos link in the navigation for visitors', async () => {
    renderApp('/')

    expect(await screen.findByRole('link', { name: 'Trofeos' })).toHaveAttribute('href', '/trofeos')
  })
})
