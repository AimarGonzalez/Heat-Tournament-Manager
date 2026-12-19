import { screen } from '@testing-library/react'
import { dataset, withoutLive } from '../../testing/datasets'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

const asPlayer = async (label: string, environment = testEnvironment()) => {
  const rendered = renderApp('/resultados', environment)
  await loginAs(rendered.user, label)
  return rendered
}

describe('Results', () => {
  it('asks a visitor to log in', async () => {
    renderApp('/resultados')

    expect(await screen.findByText('Inicia sesión para registrar resultados.')).toBeInTheDocument()
  })

  it('shows the Resultados link only to logged users when a championship is live', async () => {
    const { user } = renderApp('/')
    await screen.findByRole('heading', { name: 'Campeonato de Invierno' })
    expect(screen.queryByRole('link', { name: 'Resultados' })).not.toBeInTheDocument()

    await loginAs(user, 'Bruno Pérez')

    expect(await screen.findByRole('link', { name: 'Resultados' })).toHaveAttribute('href', '/resultados')
  })

  it('hides the Resultados link when nothing is live', async () => {
    const { user } = renderApp('/', testEnvironment({ dataset: withoutLive(dataset()) }))
    await loginAs(user, 'Bruno Pérez')
    await screen.findByText('Hola, Rayo')

    expect(screen.queryByRole('link', { name: 'Resultados' })).not.toBeInTheDocument()
  })

  it('shows a seated player only the form of their own table', async () => {
    await asPlayer('Bruno Pérez')

    expect(await screen.findByRole('heading', { name: 'Mesa 1' })).toBeInTheDocument()
    expect(screen.getByLabelText('Posición de Rayo')).toBeInTheDocument()
    expect(screen.queryByLabelText('Posición de Turbo')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Mesa')).toBeDisabled()
  })

  it('tells a player who is not seated that there is nothing to fill', async () => {
    const unseated = { ...dataset(), assignments: dataset().assignments.filter((a) => a.playerId !== 'P0002') }
    await asPlayer('Bruno Pérez', testEnvironment({ dataset: unseated }))

    expect(await screen.findByText('No estás sentado en ninguna mesa de este campeonato.')).toBeInTheDocument()
  })

  it('shows the saved positions with who saved them and when', async () => {
    await asPlayer('Bruno Pérez')

    expect(await screen.findByLabelText('Posición de Rayo')).toHaveValue('4')
    expect(screen.getByText(/Guardado por Elena Sanz el/)).toBeInTheDocument()
  })

  it('saves the positions of a race that has no results yet', async () => {
    const { user } = await asPlayer('Bruno Pérez')
    await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 3')

    await user.selectOptions(screen.getByLabelText('Posición de Rayo'), '2')
    await user.selectOptions(screen.getByLabelText('Posición de Carla Gómez'), '1')
    await user.click(screen.getByRole('button', { name: 'Guardar resultados' }))

    expect(await screen.findByText('Resultados guardados.')).toBeInTheDocument()
    expect(await screen.findByText(/Guardado por Rayo el/)).toBeInTheDocument()
  })

  it('shows the API error when two players share a position', async () => {
    const { user } = await asPlayer('Bruno Pérez')
    await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 3')

    await user.selectOptions(screen.getByLabelText('Posición de Rayo'), '1')
    await user.selectOptions(screen.getByLabelText('Posición de Carla Gómez'), '1')
    await user.click(screen.getByRole('button', { name: 'Guardar resultados' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText('Resultados guardados.')).not.toBeInTheDocument()
  })

  it('lets an admin pick any table', async () => {
    const { user } = await asPlayer('Ana Admin (admin)')
    const tableSelect = await screen.findByLabelText('Mesa')

    await user.selectOptions(tableSelect, 'Mesa 2')

    expect(screen.getByLabelText('Posición de Turbo')).toBeInTheDocument()
    expect(screen.queryByLabelText('Posición de Rayo')).not.toBeInTheDocument()
  })
})
