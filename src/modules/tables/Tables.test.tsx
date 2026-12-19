import { screen, within } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'
import { dataset, withoutLive } from '../../testing/datasets'

const asAdmin = async () => {
  const rendered = renderApp('/mesas')
  await loginAs(rendered.user, 'Ana Admin (admin)')
  await screen.findByRole('heading', { name: /Mesas ·/ })
  return rendered
}

describe('Tables management', () => {
  it('is not available to regular players', async () => {
    const { user } = renderApp('/mesas')
    await loginAs(user, 'Bruno Pérez')

    expect(await screen.findByText('Solo los administradores pueden gestionar las mesas.')).toBeInTheDocument()
  })

  it('has no navigation link for regular players', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Bruno Pérez')
    await screen.findByText('Hola, Rayo')

    expect(screen.queryByRole('link', { name: 'Mesas' })).not.toBeInTheDocument()
  })

  it('shows the Mesas link to admins', async () => {
    const { user } = renderApp('/')
    await loginAs(user, 'Ana Admin (admin)')

    expect(await screen.findByRole('link', { name: 'Mesas' })).toHaveAttribute('href', '/mesas')
  })

  it('tells the admin when there is no championship in progress', async () => {
    const { user } = renderApp('/mesas', testEnvironment({ dataset: withoutLive(dataset()) }))
    await loginAs(user, 'Ana Admin (admin)')

    expect(await screen.findByText('No hay ningún campeonato en curso.')).toBeInTheDocument()
  })

  it('lists the players of each table', async () => {
    await asAdmin()

    expect(within(screen.getByLabelText('Mesa 1')).getByText('Rayo')).toBeInTheDocument()
    expect(within(screen.getByLabelText('Mesa 2')).getByText('Turbo')).toBeInTheDocument()
  })

  it('moves a player to the bench and back to a table', async () => {
    const { user } = await asAdmin()

    await user.selectOptions(screen.getByLabelText('Mover a Rayo'), 'Banquillo')

    expect(within(await screen.findByLabelText('Banquillo')).getByText('Rayo')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Mover a Rayo'), 'Mesa 2')
    expect(within(await screen.findByLabelText('Mesa 2')).getByText('Rayo')).toBeInTheDocument()
  })

  it('empties the tables sending everybody to the bench', async () => {
    const { user } = await asAdmin()

    await user.click(screen.getByRole('button', { name: 'Vaciar mesas' }))

    await within(await screen.findByLabelText('Banquillo')).findByText('Rayo')
    expect(within(screen.getByLabelText('Banquillo')).getAllByRole('combobox', { name: /^Mover a/ })).toHaveLength(8)
  })

  it('assigns the bench to tables randomly', async () => {
    const { user } = await asAdmin()
    await user.click(screen.getByRole('button', { name: 'Vaciar mesas' }))
    await within(await screen.findByLabelText('Banquillo')).findByText('Rayo')

    await user.click(screen.getByRole('button', { name: 'Asignar aleatoriamente' }))

    expect(await within(screen.getByLabelText('Banquillo')).findByText('Vacía')).toBeInTheDocument()
  })

  it('assigns by category after setting the category of a player', async () => {
    const { user } = await asAdmin()
    await user.selectOptions(screen.getByLabelText('Categoría de Rayo'), 'Media')
    await user.click(screen.getByRole('button', { name: 'Vaciar mesas' }))
    await within(await screen.findByLabelText('Banquillo')).findByText('Rayo')

    await user.click(screen.getByRole('button', { name: 'Asignar por categoría' }))

    expect(await within(screen.getByLabelText('Banquillo')).findByText('Vacía')).toBeInTheDocument()
    expect(screen.getByLabelText('Categoría de Rayo')).toHaveValue('2')
  })

  it('changes the number of tables', async () => {
    const { user } = await asAdmin()
    const input = screen.getByLabelText('Número de mesas')

    await user.clear(input)
    await user.type(input, '3')
    await user.click(screen.getByRole('button', { name: 'Guardar mesas' }))

    expect(await screen.findByLabelText('Mesa 3')).toBeInTheDocument()
  })

  it('shows the API error when the table count is invalid', async () => {
    const { user } = await asAdmin()
    const input = screen.getByLabelText('Número de mesas')

    await user.clear(input)
    await user.type(input, '-1')
    await user.click(screen.getByRole('button', { name: 'Guardar mesas' }))

    expect(await screen.findByText(/El número de mesas no es válido/)).toBeInTheDocument()
  })

  it('offers the categories of the championship by name', async () => {
    await asAdmin()

    const options = within(screen.getByLabelText('Categoría de Rayo')).getAllByRole('option')

    expect(options.map((option) => option.textContent)).toEqual(['Categoría…', 'Alta', 'Media', 'Baja'])
  })

  it('shows the saved category of each player on load', async () => {
    await asAdmin()

    expect(screen.getByLabelText('Categoría de Rayo')).toHaveValue('1')
    expect(screen.getByLabelText('Categoría de Turbo')).toHaveValue('2')
    expect(screen.getByLabelText('Categoría de Chispa')).toHaveValue('3')
  })
})
