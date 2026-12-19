import { screen, waitFor, within } from '@testing-library/react'
import { loginAs, renderApp } from '../../testing/renderApp'

const openAdmin = async (label = 'Ana Admin (admin)') => {
  const rendered = renderApp('/admin')
  await loginAs(rendered.user, label)
  return rendered
}

const selectChampionship = async (user: Awaited<ReturnType<typeof openAdmin>>['user'], name: string) => {
  await user.selectOptions(await screen.findByLabelText('Campeonato'), name)
}

describe('Admin page', () => {
  it('asks a visitor and a regular player to be an admin', async () => {
    renderApp('/admin')
    expect(await screen.findByText('Esta página es solo para administradores.')).toBeInTheDocument()
  })

  it('refuses a regular player', async () => {
    const { user } = renderApp('/admin')
    await loginAs(user, 'Bruno Pérez')

    expect(await screen.findByText('Esta página es solo para administradores.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
  })

  it('shows the Admin link to admins', async () => {
    await openAdmin()

    expect(await screen.findByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin')
  })

  it('lists registrations with email, source and payment', async () => {
    const { user } = await openAdmin()
    await selectChampionship(user, 'Campeonato de Primavera')

    const table = await screen.findByRole('table', { name: 'Inscripciones' })

    expect(within(table).getAllByRole('row')).toHaveLength(4)
    expect(within(table).getByText('bruno.pérez@example.com')).toBeInTheDocument()
    expect(within(table).getByLabelText('Pagado Rayo')).toBeChecked()
    expect(within(table).getByLabelText('Pagado Carla Gómez')).not.toBeChecked()
  })

  it('marks a registration as paid', async () => {
    const { user } = await openAdmin()
    await selectChampionship(user, 'Campeonato de Primavera')

    await user.click(await screen.findByLabelText('Pagado Carla Gómez'))

    await waitFor(() => expect(screen.getByLabelText('Pagado Carla Gómez')).toBeChecked())
  })

  it('unmarks a registration as paid', async () => {
    const { user } = await openAdmin()
    await selectChampionship(user, 'Campeonato de Primavera')

    await user.click(await screen.findByLabelText('Pagado Rayo'))

    await waitFor(() => expect(screen.getByLabelText('Pagado Rayo')).not.toBeChecked())
  })

  it('shows the error of a failed admin action and disables the controls while it runs', async () => {
    const { user, client } = await openAdmin()
    await selectChampionship(user, 'Campeonato de Primavera')
    await screen.findByRole('table', { name: 'Inscripciones' })
    const failing = { ok: false as const, error: { code: 'FORBIDDEN' as const, message: 'No se pudo marcar el pago.' } }
    vi.spyOn(client(), 'setPaid').mockResolvedValue(failing)

    await user.click(screen.getByLabelText('Pagado Carla Gómez'))

    expect(await screen.findByText('No se pudo marcar el pago.')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByLabelText('Pagado Carla Gómez')).toBeEnabled())
  })

  it('registers a player who is not registered yet', async () => {
    const { user } = await openAdmin()
    await selectChampionship(user, 'Campeonato de Primavera')
    await screen.findByRole('table', { name: 'Inscripciones' })
    const select = screen.getByLabelText('Inscribir jugador', { selector: 'select' })
    expect(within(select).queryByRole('option', { name: 'Rayo' })).not.toBeInTheDocument()

    await user.selectOptions(select, 'Elena Sanz')
    await user.click(screen.getByRole('button', { name: 'Inscribir' }))

    const table = await screen.findByRole('table', { name: 'Inscripciones' })
    await waitFor(() => expect(within(table).getByText('Elena Sanz')).toBeInTheDocument())
    expect(within(table).getByText('manual')).toBeInTheDocument()
  })

  it('removes a registration only after confirming', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    const { user } = await openAdmin()
    await selectChampionship(user, 'Campeonato de Primavera')
    const remove = await screen.findByRole('button', { name: 'Quitar Carla Gómez' })

    await user.click(remove)
    expect(screen.getByLabelText('Pagado Carla Gómez')).toBeInTheDocument()

    await user.click(remove)
    await waitFor(() => expect(screen.queryByLabelText('Pagado Carla Gómez')).not.toBeInTheDocument())
    expect(confirm).toHaveBeenCalledTimes(2)
    confirm.mockRestore()
  })

  it('shows the API error when the championship does not exist', async () => {
    const { user } = await openAdmin()
    await screen.findByLabelText('Campeonato')

    await user.type(screen.getByLabelText('Otro campeonato (ID)'), 'NOPE')

    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })
})
