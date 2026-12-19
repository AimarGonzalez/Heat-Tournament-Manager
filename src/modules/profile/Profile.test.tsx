import { screen } from '@testing-library/react'
import { loginAs, renderApp } from '../../testing/renderApp'

describe('Profile', () => {
  it('asks a visitor to log in', async () => {
    renderApp('/perfil')

    expect(await screen.findByText('Inicia sesión para editar tu perfil.')).toBeInTheDocument()
  })

  it('shows only the own name and email', async () => {
    const { user } = renderApp('/perfil')
    await loginAs(user, 'Bruno Pérez')

    expect(await screen.findByText('Bruno Pérez')).toBeInTheDocument()
    expect(screen.getByText('bruno.pérez@example.com')).toBeInTheDocument()
    expect(screen.queryByText(/carla/i)).not.toBeInTheDocument()
  })

  it('saves a new alias and uses it across the app', async () => {
    const { user } = renderApp('/perfil')
    await loginAs(user, 'Carla Gómez')
    const input = await screen.findByLabelText('Alias')

    await user.type(input, 'Cometa')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('Perfil guardado.')).toBeInTheDocument()
    expect(screen.getByText('Hola, Cometa')).toBeInTheDocument()
  })

  it('shows the validation error returned by the API', async () => {
    const { user } = renderApp('/perfil')
    await loginAs(user, 'Carla Gómez')

    await user.type(await screen.findByLabelText('Alias'), 'x'.repeat(31))
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText(/no puede superar 30 caracteres/)).toBeInTheDocument()
  })
})
