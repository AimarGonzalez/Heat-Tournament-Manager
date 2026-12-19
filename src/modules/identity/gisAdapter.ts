const GIS_SRC = 'https://accounts.google.com/gsi/client'

type GoogleCredentialResponse = { readonly credential: string }

type GoogleIdentity = {
  readonly accounts: {
    readonly id: {
      initialize: (config: {
        client_id: string
        callback: (response: GoogleCredentialResponse) => void
      }) => void
      renderButton: (parent: HTMLElement, options: Record<string, string>) => void
    }
  }
}

export type GisAdapter = {
  readonly renderButton: (
    parent: HTMLElement,
    clientId: string,
    onCredential: (idToken: string) => void,
  ) => Promise<void>
}

const loadScript = (): Promise<GoogleIdentity> =>
  new Promise((resolve, reject) => {
    const existing = (window as unknown as { google?: GoogleIdentity }).google
    if (existing !== undefined) {
      resolve(existing)
      return
    }
    const script = document.createElement('script')
    script.src = GIS_SRC
    script.async = true
    script.onload = () => resolve((window as unknown as { google: GoogleIdentity }).google)
    script.onerror = () => reject(new Error('No se pudo cargar Google Sign-In'))
    document.head.appendChild(script)
  })

export const realGisAdapter: GisAdapter = {
  renderButton: async (parent, clientId, onCredential) => {
    const google = await loadScript()
    google.accounts.id.initialize({
      client_id: clientId,
      callback: ({ credential }) => onCredential(credential),
    })
    google.accounts.id.renderButton(parent, { theme: 'outline', size: 'medium', locale: 'es' })
  },
}
