import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import type { PrivatePlayer } from '@shared/api/contract'
import { useApiRuntime } from '../../api'
import { Loading, PlayerAvatar } from '../../ui'
import { LoginControl, sessionOf, useSession } from '../identity'
import { useImageResizer } from './resizeImage'

type Feedback = { readonly kind: 'success' | 'danger'; readonly text: string }

type FormProps = {
  readonly player: PrivatePlayer
  readonly onSaved: (player: PrivatePlayer) => void
}

const AVATAR_PREVIEW_SIZE = 96

const AvatarSection = ({ player, onSaved }: FormProps) => {
  const { client } = useApiRuntime()
  const resize = useImageResizer()
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const run = async (text: string, request: () => ReturnType<typeof client.removeAvatar>) => {
    setBusy(true)
    setFeedback(null)
    try {
      const response = await request()
      if (response.ok) {
        onSaved(response.data.player)
        setFeedback({ kind: 'success', text })
      } else {
        setFeedback({ kind: 'danger', text: response.error.message })
      }
    } catch {
      setFeedback({ kind: 'danger', text: 'No se pudo procesar la imagen' })
    } finally {
      setBusy(false)
    }
  }

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const file = input.files?.[0]
    if (file === undefined) return
    await run('Imagen guardada.', async () => client.uploadAvatar(await resize(file)))
    input.value = ''
  }

  return (
    <section className="mb-4" aria-labelledby="avatar-title">
      <h2 className="h5" id="avatar-title">
        Imagen de perfil
      </h2>
      <div className="mb-2">
        <PlayerAvatar url={player.avatarUrl} size={AVATAR_PREVIEW_SIZE} />
      </div>
      <Form.Group className="mb-2" controlId="avatar-file">
        <Form.Label>Subir imagen</Form.Label>
        <Form.Control
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={(event) => void upload(event as ChangeEvent<HTMLInputElement>)}
        />
      </Form.Group>
      <Button
        variant="outline-secondary"
        disabled={busy || player.avatarUrl === ''}
        onClick={() => void run('Imagen quitada.', () => client.removeAvatar({}))}
      >
        Quitar imagen
      </Button>
      {feedback !== null && (
        <Alert className="mt-2" variant={feedback.kind}>
          {feedback.text}
        </Alert>
      )}
    </section>
  )
}

const ProfileForm = ({ player, onSaved }: FormProps) => {
  const { client } = useApiRuntime()
  const [alias, setAlias] = useState(player.alias)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const save = async (event: FormEvent) => {
    event.preventDefault()
    const response = await client.updateProfile({ alias })
    if (response.ok) {
      onSaved(response.data.player)
      setAlias(response.data.player.alias)
      setFeedback({ kind: 'success', text: 'Perfil guardado.' })
    } else {
      setFeedback({ kind: 'danger', text: response.error.message })
    }
  }

  return (
    <Form onSubmit={(event) => void save(event)}>
      <p>
        Nombre: <strong>{player.name}</strong>
        <br />
        Email: <strong>{player.email}</strong>
      </p>
      <Form.Group className="mb-3" controlId="alias">
        <Form.Label>Alias</Form.Label>
        <Form.Control value={alias} onChange={(event) => setAlias(event.target.value)} />
        <Form.Text>Si no tienes alias, se mostrará tu nombre real.</Form.Text>
      </Form.Group>
      {feedback !== null && <Alert variant={feedback.kind}>{feedback.text}</Alert>}
      <Button type="submit">Guardar</Button>
    </Form>
  )
}

export const Profile = () => {
  const { state, applyPlayer } = useSession()
  if (state.status === 'loading') return <Loading />
  const session = sessionOf(state)
  return (
    <>
      <h1>Editar mi perfil</h1>
      {session === null ? (
        <Alert variant="info" className="d-flex align-items-center gap-3 flex-wrap">
          <span>Inicia sesión para editar tu perfil.</span>
          <LoginControl />
        </Alert>
      ) : (
        <>
          <AvatarSection player={session.player} onSaved={applyPlayer} />
          <ProfileForm player={session.player} onSaved={applyPlayer} />
        </>
      )}
    </>
  )
}
