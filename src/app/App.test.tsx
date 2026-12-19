import { render, screen } from '@testing-library/react'
import { App } from './App'

describe('App', () => {
  it('shows the application title in the navbar', () => {
    render(<App />)
    expect(screen.getAllByText('HEAT Tournament Manager').length).toBeGreaterThan(0)
  })
})
