import { render, screen, waitFor } from '@testing-library/react'
import { GoogleSignInButton } from './GoogleSignInButton'
import type { GisAdapter } from './gisAdapter'

describe('GoogleSignInButton', () => {
  it('renders the Google button with the client id and forwards credentials', async () => {
    const onCredential = vi.fn()
    const renderButton = vi.fn<GisAdapter['renderButton']>(async (_parent, _clientId, callback) => {
      callback('jwt-token')
    })

    render(<GoogleSignInButton clientId="cid" adapter={{ renderButton }} onCredential={onCredential} />)

    await waitFor(() => expect(onCredential).toHaveBeenCalledWith('jwt-token'))
    expect(renderButton.mock.calls[0][1]).toBe('cid')
  })

  it('warns when the Google script cannot be loaded', async () => {
    const adapter: GisAdapter = { renderButton: async () => Promise.reject(new Error('blocked')) }

    render(<GoogleSignInButton clientId="cid" adapter={adapter} onCredential={() => undefined} />)

    expect(await screen.findByText(/No se pudo cargar el inicio de sesión de Google/)).toBeInTheDocument()
  })

  it('does not render the button again when onCredential changes and uses the latest callback', async () => {
    const first = vi.fn()
    const second = vi.fn()
    let captured: (token: string) => void = () => undefined
    const renderButton = vi.fn<GisAdapter['renderButton']>(async (_parent, _clientId, callback) => {
      captured = callback
    })
    const adapter: GisAdapter = { renderButton }

    const { rerender } = render(<GoogleSignInButton clientId="cid" adapter={adapter} onCredential={first} />)
    await waitFor(() => expect(renderButton).toHaveBeenCalledTimes(1))

    rerender(<GoogleSignInButton clientId="cid" adapter={adapter} onCredential={second} />)
    captured('jwt-token')

    expect(renderButton).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledWith('jwt-token')
    expect(first).not.toHaveBeenCalled()
  })
})
