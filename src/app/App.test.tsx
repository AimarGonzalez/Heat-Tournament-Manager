import { render, screen } from '@testing-library/react'
import { App } from './App'
import { testEnvironment } from '../testing/renderApp'

describe('App', () => {
  it('shows the application title and the live championship from the default mock data', async () => {
    render(<App environment={testEnvironment()} />)

    expect(screen.getAllByText('HEAT Tournament Manager').length).toBeGreaterThan(0)
    expect(await screen.findByRole('heading', { name: 'Campeonato de Invierno' })).toBeInTheDocument()
  })
})
