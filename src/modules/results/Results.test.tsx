import { screen, waitFor, within } from '@testing-library/react'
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

  describe('cards', () => {
    it('shows the saved cards of the race checked', async () => {
      await asPlayer('Bruno Pérez')

      expect(await screen.findByRole('checkbox', { name: 'Motor reforzado de Rayo' })).toBeChecked()
      expect(screen.getByRole('checkbox', { name: 'Neumáticos blandos de Rayo' })).not.toBeChecked()
    })

    it('saves the chosen cards together with the positions', async () => {
      const { user, client } = await asPlayer('Bruno Pérez')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 3')

      await user.click(screen.getByRole('checkbox', { name: 'Neumáticos blandos de Rayo' }))
      await user.click(screen.getByRole('checkbox', { name: 'Patrocinador Lácteos de Rayo' }))
      await user.selectOptions(screen.getByLabelText('Posición de Rayo'), '1')
      await user.click(screen.getByRole('button', { name: 'Guardar resultados' }))

      expect(await screen.findByText('Resultados guardados.')).toBeInTheDocument()
      const home = await client().getHome()
      const saved = home.ok ? home.data.live?.cards.find((c) => c.raceNumber === 3 && c.playerId === 'P0002') : undefined
      expect(saved?.cardIds.slice().sort()).toEqual(['K01', 'K06'])
    })

    it('saves cards alone without touching the positions', async () => {
      const { user, client } = await asPlayer('Bruno Pérez')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 3')

      await user.click(screen.getByRole('checkbox', { name: 'Alerón trasero de Carla Gómez' }))
      await user.click(screen.getByRole('button', { name: 'Guardar resultados' }))

      expect(await screen.findByText('Resultados guardados.')).toBeInTheDocument()
      const home = await client().getHome()
      expect(home.ok && home.data.live?.results.some((r) => r.raceNumber === 3)).toBe(false)
      expect(home.ok && home.data.live?.cards.some((c) => c.raceNumber === 3 && c.playerId === 'P0003')).toBe(true)
    })

    it('disables a fourth upgrade card but not the sponsors', async () => {
      const { user } = await asPlayer('Bruno Pérez')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 3')

      await user.click(screen.getByRole('checkbox', { name: 'Neumáticos blandos de Rayo' }))
      await user.click(screen.getByRole('checkbox', { name: 'Alerón trasero de Rayo' }))
      await user.click(screen.getByRole('checkbox', { name: 'Motor reforzado de Rayo' }))

      expect(screen.getByRole('checkbox', { name: 'Frenos de carbono de Rayo' })).toBeDisabled()
      expect(screen.getByRole('checkbox', { name: 'Patrocinador Aceros de Rayo' })).toBeEnabled()
      expect(screen.getByRole('checkbox', { name: 'Motor reforzado de Rayo' })).toBeEnabled()
    })
  })

  describe('validation', () => {
    const group = (label: string) => screen.getByLabelText(label)

    it('shows who validated and the validated badge', async () => {
      const { user } = await asPlayer('Bruno Pérez')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 1')

      const own = await screen.findByLabelText('Validación de posición de Rayo')

      expect(within(own).getByText('validado')).toBeInTheDocument()
      expect(own).toHaveTextContent('validado por Carla Gómez, Dieguito')
    })

    it('does not offer a player to validate their own data or what is validated already', async () => {
      const { user } = await asPlayer('Bruno Pérez')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 1')
      await screen.findByLabelText('Validación de posición de Rayo')

      expect(screen.queryByRole('button', { name: 'Validar posición de Rayo' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Validar posición de Carla Gómez' })).not.toBeInTheDocument()
    })

    it('lets a table-mate validate a position and then lists them as validator', async () => {
      const { user } = await asPlayer('Bruno Pérez')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 1')

      await user.click(await screen.findByRole('button', { name: 'Validar posición de Dieguito' }))

      await waitFor(() => expect(group('Validación de posición de Dieguito')).toHaveTextContent('validado por Rayo'))
      expect(screen.queryByRole('button', { name: 'Validar posición de Dieguito' })).not.toBeInTheDocument()
      expect(within(group('Validación de posición de Dieguito')).queryByText('validado')).not.toBeInTheDocument()
    })

    it('lets a table-mate validate cards', async () => {
      const { user } = await asPlayer('Bruno Pérez')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 1')

      await user.click(await screen.findByRole('button', { name: 'Validar cartas de Carla Gómez' }))

      await waitFor(() => expect(group('Validación de cartas de Carla Gómez')).toHaveTextContent('validado por Rayo'))
    })

    it('shows the API error when the validator entered the data themselves', async () => {
      const { user } = await asPlayer('Bruno Pérez')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 3')
      await user.selectOptions(screen.getByLabelText('Posición de Rayo'), '2')
      await user.selectOptions(screen.getByLabelText('Posición de Carla Gómez'), '1')
      await user.click(screen.getByRole('button', { name: 'Guardar resultados' }))

      await user.click(await screen.findByRole('button', { name: 'Validar posición de Carla Gómez' }))

      expect(await screen.findByText('No puedes validar datos que has introducido tú')).toBeInTheDocument()
    })

    it('does not offer validation to an admin who is not seated at the table', async () => {
      const { user } = await asPlayer('Ana Admin (admin)')
      await user.selectOptions(await screen.findByLabelText('Carrera'), 'Carrera 1')
      await screen.findByLabelText('Validación de posición de Rayo')

      expect(screen.queryByRole('button', { name: /^Validar/ })).not.toBeInTheDocument()
    })
  })

  describe('closing', () => {
    const closable = () => {
      const source = dataset()
      return {
        ...source,
        championships: source.championships.map((c) => (c.championshipId === 'C0000' ? { ...c, raceCount: 1 } : c)),
        validations: source.assignments.flatMap((seat) =>
          ['V1', 'V2'].map((validatorId) => ({
            championshipId: 'C0000',
            raceNumber: 1,
            playerId: seat.playerId,
            kind: 'position' as const,
            validatorId,
            validatedAt: '2030-03-01T10:00:00.000Z',
          })),
        ),
      }
    }

    it('lists what is missing and keeps the participant button disabled', async () => {
      await asPlayer('Bruno Pérez')

      const panel = await screen.findByRole('region', { name: 'Cierre del campeonato' })

      expect(within(panel).getByRole('region', { name: 'Resultados pendientes' })).toHaveTextContent('Carrera 3 · Rayo')
      expect(within(panel).getByRole('region', { name: 'Posiciones sin validar' })).toHaveTextContent('Carrera 1 · Dieguito')
      expect(within(panel).getByRole('button', { name: 'Cerrar campeonato' })).toBeDisabled()
      expect(within(panel).queryByRole('button', { name: 'Forzar cierre' })).not.toBeInTheDocument()
    })

    it('lets a participant close a championship that is complete and validated', async () => {
      const { user } = await asPlayer('Bruno Pérez', testEnvironment({ dataset: closable() }))

      await user.click(await screen.findByRole('button', { name: 'Cerrar campeonato' }))

      expect(await screen.findByText('No hay ningún campeonato en curso.')).toBeInTheDocument()
    })

    it('asks an admin for confirmation before forcing the closing', async () => {
      const { user } = await asPlayer('Ana Admin (admin)')
      await user.click(await screen.findByRole('button', { name: 'Forzar cierre' }))

      await user.click(await screen.findByRole('button', { name: 'Cancelar' }))

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      expect(screen.getByRole('region', { name: 'Cierre del campeonato' })).toBeInTheDocument()
    })

    it('lets an admin force the closing and the home shows the final result', async () => {
      const source = dataset()
      const withoutNext = { ...source, championships: source.championships.filter((c) => c.championshipId !== 'C0001') }
      const { user } = await asPlayer('Ana Admin (admin)', testEnvironment({ dataset: withoutNext }))
      await user.click(await screen.findByRole('button', { name: 'Forzar cierre' }))
      await user.click(await screen.findByRole('button', { name: 'Confirmar cierre forzado' }))
      expect(await screen.findByText('No hay ningún campeonato en curso.')).toBeInTheDocument()

      await user.click(screen.getByRole('link', { name: 'Inicio' }))

      expect(await screen.findByRole('region', { name: 'Podio' })).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Clasificación final' })).toBeInTheDocument()
    })
  })
})
