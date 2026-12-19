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
})
