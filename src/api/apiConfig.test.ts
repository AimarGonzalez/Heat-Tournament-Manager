import { createApiRuntime, readApiConfig } from './apiConfig'

describe('readApiConfig', () => {
  it('defaults to mock mode when VITE_API_MODE is unset', () => {
    expect(readApiConfig({}).mode).toBe('mock')
  })

  it('reads http mode and the urls', () => {
    const config = readApiConfig({
      VITE_API_MODE: 'http',
      VITE_API_URL: 'https://real',
      VITE_API_URL_TEST: 'https://test',
      VITE_GOOGLE_CLIENT_ID: 'cid',
    })

    expect(config).toEqual({ mode: 'http', apiUrl: 'https://real', apiUrlTest: 'https://test', googleClientId: 'cid' })
  })
})

describe('createApiRuntime', () => {
  const now = () => new Date('2030-03-01T10:00:00')
  const config = readApiConfig({ VITE_API_MODE: 'http', VITE_API_URL: 'https://real', VITE_API_URL_TEST: 'https://test', VITE_GOOGLE_CLIENT_ID: 'cid' })

  it('uses Google login and the real url outside debug mode', async () => {
    const calls: string[] = []
    vi.stubGlobal('fetch', async (url: string) => {
      calls.push(url)
      return new Response('{"ok":true,"data":{"status":"ok"}}')
    })
    const runtime = createApiRuntime({ config, debug: false, getIdToken: () => null, now })

    await runtime.client.ping()
    vi.unstubAllGlobals()

    expect(runtime.login).toEqual({ kind: 'google', clientId: 'cid' })
    expect(calls).toEqual(['https://real?action=ping'])
  })

  it('points to the test url and posts everything in debug mode', async () => {
    const calls: { url: string; method?: string }[] = []
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      calls.push({ url, method: init?.method })
      return new Response('{"ok":true,"data":{"status":"ok"}}')
    })
    const runtime = createApiRuntime({ config, debug: true, getIdToken: () => 'adm', now })

    await runtime.client.ping()
    vi.unstubAllGlobals()

    expect(calls).toEqual([{ url: 'https://test', method: 'POST' }])
  })

  it('uses a different mock dataset in debug mode', async () => {
    const mock = readApiConfig({})
    const normal = createApiRuntime({ config: mock, debug: false, getIdToken: () => null, now })
    const debug = createApiRuntime({ config: mock, debug: true, getIdToken: () => 'mock:P0001', now })

    const normalHome = await normal.client.getHome()
    const debugHome = await debug.client.getHome()

    expect(normalHome.ok && normalHome.data.championship?.name).toBe('Campeonato de Primavera')
    expect(debugHome.ok && debugHome.data.championship?.name).toBe('Campeonato de PRUEBAS')
  })
})
