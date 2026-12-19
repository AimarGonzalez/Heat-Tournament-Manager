import { screen } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'
import { dataset, withoutLive } from '../../testing/datasets'

describe('Start championship', () => {
  it('is not offered to a regular player', async () => {
    const { user } = renderApp('/', testEnvironment({ dataset: withoutLive(dataset()) }))
    await loginAs(user, 'Bruno Pérez')

    await screen.findByRole('heading', { name: 'Campeonato de Primavera' })
    expect(screen.queryByRole('button', { name: 'Iniciar campeonato' })).not.toBeInTheDocument()
  })

  it('is not offered while another championship is live', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')

    await screen.findByRole('heading', { name: 'Campeonato de Primavera' })
    expect(screen.queryByRole('button', { name: 'Iniciar campeonato' })).not.toBeInTheDocument()
  })

  it('lets the admin start the published championship and then shows it live', async () => {
    const { user } = renderApp('/', testEnvironment({ dataset: withoutLive(dataset()) }))
    await loginAs(user, 'Ana Admin (admin)')
    const count = await screen.findByLabelText('Número de carreras')

    await user.clear(count)
    await user.type(count, '5')
    await user.click(screen.getByRole('button', { name: 'Iniciar campeonato' }))

    expect(await screen.findByRole('region', { name: 'Campeonato en curso' })).toHaveTextContent('5 carreras')
  })

  it('shows the API error when the race count is invalid', async () => {
    const { user } = renderApp('/', testEnvironment({ dataset: withoutLive(dataset()) }))
    await loginAs(user, 'Ana Admin (admin)')
    const count = await screen.findByLabelText('Número de carreras')

    await user.clear(count)
    await user.type(count, '0')
    await user.click(screen.getByRole('button', { name: 'Iniciar campeonato' }))

    expect(await screen.findByText(/número de carreras/)).toBeInTheDocument()
  })
})
