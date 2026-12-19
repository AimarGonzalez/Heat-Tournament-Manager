import { screen } from '@testing-library/react'
import { dataset, withoutLive } from '../../testing/datasets'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Registration', () => {
  it('asks a visitor to log in', async () => {
    renderApp('/inscripcion')

    expect(await screen.findByText('Inicia sesión para continuar.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirmar inscripción' })).not.toBeInTheDocument()
  })

  it('registers a logged player, shows the confirmation with the total and a pending payment', async () => {
    const { user } = renderApp('/inscripcion')
    await loginAs(user, 'Elena Sanz')

    await user.click(await screen.findByRole('button', { name: 'Confirmar inscripción' }))

    expect(await screen.findByText('Ya sois 4 inscritos')).toBeInTheDocument()
    expect(await screen.findByText('Pendiente')).toBeInTheDocument()
  })

  it('shows the new player in the list after registering', async () => {
    const { user } = renderApp('/inscripcion', testEnvironment({ dataset: withoutLive(dataset()) }))
    await loginAs(user, 'Elena Sanz')
    await user.click(await screen.findByRole('button', { name: 'Confirmar inscripción' }))
    await screen.findByText('Ya sois 4 inscritos')

    await user.click(screen.getByRole('link', { name: 'Volver al inicio' }))

    expect(await screen.findByRole('heading', { name: 'Inscritos (4)' })).toBeInTheDocument()
  })

  it('tells an already registered player instead of offering to register again', async () => {
    const { user } = renderApp('/inscripcion')
    await loginAs(user, 'Bruno Pérez')

    expect(await screen.findByText('Ya estás inscrito en este campeonato.')).toBeInTheDocument()
    expect(await screen.findByText('Pagado')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirmar inscripción' })).not.toBeInTheDocument()
  })
})
