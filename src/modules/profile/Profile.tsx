import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import type { PrivatePlayer } from '@shared/api/contract'
import { useApiRuntime } from '../../api'
import { Loading } from '../../ui'
import { LoginControl, sessionOf, useSession } from '../identity'

type Feedback = { readonly kind: 'success' | 'danger'; readonly text: string }

type FormProps = {
  readonly player: PrivatePlayer
  readonly onSaved: (player: PrivatePlayer) => void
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
        <ProfileForm player={session.player} onSaved={applyPlayer} />
      )}
    </>
  )
}
