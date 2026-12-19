import { screen, waitFor, within } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'
import type { User } from '../../testing/renderApp'
import { dataset, withoutLive } from '../../testing/datasets'

const upcoming = () => testEnvironment({ dataset: withoutLive(dataset()) })
const barButton = async () =>
  within(await screen.findByRole('navigation', { name: 'Acciones' })).findByRole('button', { name: 'Iniciar campeonato' })

const openModal = async (user: User) => {
  await user.click(await barButton())
  return screen.findByRole('dialog')
}

describe('Start championship', () => {
  it('hides the action from a visitor, leaving only the registration one', async () => {
    renderApp('/', upcoming())

    const bar = within(await screen.findByRole('navigation', { name: 'Acciones' }))

    expect(bar.getByRole('link', { name: 'Inscribirse' })).toBeInTheDocument()
    expect(bar.queryByRole('button', { name: 'Iniciar campeonato' })).not.toBeInTheDocument()
  })

  it('hides the action from a regular player', async () => {
    const { user } = renderApp('/', upcoming())
    await loginAs(user, 'Elena Sanz')

    const bar = within(await screen.findByRole('navigation', { name: 'Acciones' }))

    expect(bar.getByRole('link', { name: 'Inscribirse' })).toBeInTheDocument()
    expect(bar.queryByRole('button', { name: 'Iniciar campeonato' })).not.toBeInTheDocument()
  })

  it('is the second action of the bar for an admin, after the registration one', async () => {
    const { user } = renderApp('/', upcoming())
    await loginAs(user, 'Ana Admin (admin)')

    const bar = within(await screen.findByRole('navigation', { name: 'Acciones' }))

    const start = await bar.findByRole('button', { name: 'Iniciar campeonato' })
    expect(bar.getByRole('link', { name: 'Inscribirse' }).compareDocumentPosition(start)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })

  it('is not offered while another championship is live', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')

    await screen.findByRole('heading', { name: 'Campeonato de Invierno' })
    expect(screen.queryByRole('button', { name: 'Iniciar campeonato' })).not.toBeInTheDocument()
  })

  it('opens a modal asking for the race count, 3 by default', async () => {
    const { user } = renderApp('/', upcoming())
    await loginAs(user, 'Ana Admin (admin)')

    const dialog = await openModal(user)

    expect(within(dialog).getByLabelText('Número de carreras')).toHaveValue(3)
    expect(within(dialog).getByRole('button', { name: 'Iniciar' })).toBeEnabled()
  })

  it('lets the admin start the published championship and then shows it live', async () => {
    const { user } = renderApp('/', upcoming())
    await loginAs(user, 'Ana Admin (admin)')
    const dialog = await openModal(user)
    const count = within(dialog).getByLabelText('Número de carreras')

    await user.clear(count)
    await user.type(count, '5')
    await user.click(within(dialog).getByRole('button', { name: 'Iniciar' }))

    expect(await screen.findByRole('region', { name: 'Campeonato en curso' })).toHaveTextContent('5 carreras')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the API error inside the modal and keeps it open when the race count is invalid', async () => {
    const { user } = renderApp('/', upcoming())
    await loginAs(user, 'Ana Admin (admin)')
    const dialog = await openModal(user)
    const count = within(dialog).getByLabelText('Número de carreras')

    await user.clear(count)
    await user.type(count, '0')
    await user.click(within(dialog).getByRole('button', { name: 'Iniciar' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/número de carreras/)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('blocks closing the modal while the request is in flight', async () => {
    const { user, client } = renderApp('/', upcoming())
    await loginAs(user, 'Ana Admin (admin)')
    let release: () => void = () => undefined
    const pending = new Promise<void>((resolve) => (release = resolve))
    const original = client().startChampionship.bind(client())
    vi.spyOn(client(), 'startChampionship').mockImplementation(async (request) => {
      await pending
      return original(request)
    })
    const dialog = await openModal(user)

    await user.click(within(dialog).getByRole('button', { name: 'Iniciar' }))
    await user.keyboard('{Escape}')

    expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    expect(within(dialog).getByRole('button', { name: 'Iniciar' })).toBeDisabled()
    expect(within(dialog).queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    release()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('closes with Cancelar without starting anything, and reopens with the default count', async () => {
    const { user } = renderApp('/', upcoming())
    await loginAs(user, 'Ana Admin (admin)')
    const dialog = await openModal(user)
    await user.clear(within(dialog).getByLabelText('Número de carreras'))
    await user.type(within(dialog).getByLabelText('Número de carreras'), '7')

    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Campeonato de Primavera' })).toBeInTheDocument()
    expect(within(await openModal(user)).getByLabelText('Número de carreras')).toHaveValue(3)
  })
})
