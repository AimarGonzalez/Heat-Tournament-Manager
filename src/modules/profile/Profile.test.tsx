import { screen, waitFor, within } from '@testing-library/react'
import { loginAs, renderApp, testEnvironment } from '../../testing/renderApp'
import type { ImageResizer } from './resizeImage'

const PIXEL = 'QUJD'
const fakeResizer: ImageResizer = () => Promise.resolve({ mimeType: 'image/jpeg', dataBase64: PIXEL })
const picture = () => new File(['raw'], 'me.png', { type: 'image/png' })


describe('Profile', () => {
  it('asks a visitor to log in', async () => {
    renderApp('/perfil')

    expect(await screen.findByText('Inicia sesión para editar tu perfil.')).toBeInTheDocument()
  })

  it('shows only the own name and email', async () => {
    const { user } = renderApp('/perfil')
    await loginAs(user, 'Bruno Pérez')

    const heading = await screen.findByRole('heading', { level: 1 })
    const page = within(heading.parentElement as HTMLElement)

    expect(page.getByText('Bruno Pérez')).toBeInTheDocument()
    expect(page.getByText('bruno.pérez@example.com')).toBeInTheDocument()
    expect(page.queryByText(/carla/i)).not.toBeInTheDocument()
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

  describe('profile image', () => {
    const avatarImage = () => document.querySelector('img.rounded-circle')

    it('uploads the resized image and shows it', async () => {
      const resizeImage = vi.fn(fakeResizer)
      const { user } = renderApp('/perfil', testEnvironment({ resizeImage }))
      await loginAs(user, 'Carla Gómez')

      await user.upload(await screen.findByLabelText('Subir imagen'), picture())

      expect(await screen.findByText('Imagen guardada.')).toBeInTheDocument()
      expect(resizeImage).toHaveBeenCalledOnce()
      expect(avatarImage()).toHaveAttribute('src', `data:image/jpeg;base64,${PIXEL}`)
    })

    it('removes the image', async () => {
      const { user } = renderApp('/perfil', testEnvironment({ resizeImage: fakeResizer }))
      await loginAs(user, 'Carla Gómez')
      await user.upload(await screen.findByLabelText('Subir imagen'), picture())
      await screen.findByText('Imagen guardada.')

      await user.click(screen.getByRole('button', { name: 'Quitar imagen' }))

      expect(await screen.findByText('Imagen quitada.')).toBeInTheDocument()
      expect(avatarImage()).toBeNull()
    })

    it('cannot remove when there is no image', async () => {
      const { user } = renderApp('/perfil', testEnvironment({ resizeImage: fakeResizer }))
      await loginAs(user, 'Carla Gómez')

      expect(await screen.findByRole('button', { name: 'Quitar imagen' })).toBeDisabled()
    })

    it('shows the error returned by the API', async () => {
      const tooBig: ImageResizer = () =>
        Promise.resolve({ mimeType: 'image/jpeg', dataBase64: 'not base64!' })
      const { user } = renderApp('/perfil', testEnvironment({ resizeImage: tooBig }))
      await loginAs(user, 'Carla Gómez')

      await user.upload(await screen.findByLabelText('Subir imagen'), picture())

      expect(await screen.findByText('La imagen no es válida')).toBeInTheDocument()
      expect(avatarImage()).toBeNull()
    })

    it('shows an error when the image cannot be processed', async () => {
      const broken: ImageResizer = () => Promise.reject(new Error('bad image'))
      const { user } = renderApp('/perfil', testEnvironment({ resizeImage: broken }))
      await loginAs(user, 'Carla Gómez')

      await user.upload(await screen.findByLabelText('Subir imagen'), picture())

      expect(await screen.findByText('No se pudo procesar la imagen')).toBeInTheDocument()
    })

    it('disables the controls while uploading', async () => {
      let finish: () => void = () => undefined
      const slow: ImageResizer = () =>
        new Promise((resolve) => {
          finish = () => resolve({ mimeType: 'image/jpeg', dataBase64: PIXEL })
        })
      const { user } = renderApp('/perfil', testEnvironment({ resizeImage: slow }))
      await loginAs(user, 'Carla Gómez')
      const input = await screen.findByLabelText('Subir imagen')

      await user.upload(input, picture())

      await waitFor(() => expect(input).toBeDisabled())
      expect(screen.getByRole('button', { name: 'Quitar imagen' })).toBeDisabled()
      finish()
      await waitFor(() => expect(input).toBeEnabled())
    })
  })
})
