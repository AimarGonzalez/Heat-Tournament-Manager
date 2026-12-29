import { createGisAdapter, type GoogleIdentity } from './gisAdapter'

const fakeGoogle = () => {
  const initialize = vi.fn<GoogleIdentity['accounts']['id']['initialize']>()
  const renderButton = vi.fn()
  const google: GoogleIdentity = { accounts: { id: { initialize, renderButton } } }
  return { google, initialize, renderButton }
}

describe('createGisAdapter', () => {
  it('initializes Google once across several renderButton calls and uses the latest callback', async () => {
    const { google, initialize, renderButton } = fakeGoogle()
    const adapter = createGisAdapter(() => Promise.resolve(google))
    const first = vi.fn()
    const second = vi.fn()
    const parent = document.createElement('div')

    await adapter.renderButton(parent, 'cid', first)
    await adapter.renderButton(parent, 'cid', second)

    expect(initialize).toHaveBeenCalledTimes(1)
    expect(renderButton).toHaveBeenCalledTimes(2)
    initialize.mock.calls[0][0].callback({ credential: 'jwt' })
    expect(second).toHaveBeenCalledWith('jwt')
    expect(first).not.toHaveBeenCalled()
  })
})
