import { screen } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'

describe('Identity', () => {
  it('shows the user name and a logout button after logging in', async () => {
    const { user } = renderApp('/')

    await loginAs(user, 'Bruno Pérez')

    expect(await screen.findByText('Hola, Rayo')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Perfil' })).toBeInTheDocument()
  })

  it('goes back to the login picker after logging out', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Bruno Pérez')

    await user.click(await screen.findByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByRole('combobox', { name: 'Entrar como…' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Perfil' })).not.toBeInTheDocument()
  })

  it('restores the session from the stored credential', async () => {
    window.sessionStorage.setItem('heat.idToken', 'mock:P0003')

    renderApp('/', testEnvironment())

    expect(await screen.findByText('Hola, Carla Gómez')).toBeInTheDocument()
  })

  it('drops a stored credential the API does not recognise', async () => {
    window.sessionStorage.setItem('heat.idToken', 'mock:P9999')

    renderApp('/', testEnvironment())

    expect(await screen.findByRole('combobox', { name: 'Entrar como…' })).toBeInTheDocument()
    expect(window.sessionStorage.getItem('heat.idToken')).toBeNull()
  })
})
