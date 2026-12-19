import { useCallback, useState } from 'react'
import { Alert, Button, Modal } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import type { PublicChampionship } from '@shared/api/contract'
import { useApiQuery, useApiRuntime } from '../../api'
import { Loading, QueryView } from '../../ui'
import { ChampionshipSummary } from './ChampionshipSummary'
import { LoginPrompt } from './LoginPrompt'
import { PaymentStatus } from './PaymentStatus'
import { sessionOf, useSession } from '../identity'

type FormProps = { readonly championship: PublicChampionship }

const RegistrationForm = ({ championship }: FormProps) => {
  const { client } = useApiRuntime()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const statusFetcher = useCallback(
    () => client.getMyRegistration({ championshipId: championship.championshipId }),
    [client, championship.championshipId],
  )
  const status = useApiQuery(statusFetcher)

  const confirm = async () => {
    setSubmitting(true)
    const response = await client.register({ championshipId: championship.championshipId })
    setSubmitting(false)
    if (response.ok) navigate('/inscripcion/confirmada', { state: { registeredCount: response.data.registeredCount } })
    else setError(response.error.message)
  }

  return (
    <QueryView query={status}>
      {({ registered }) =>
        registered ? (
          <>
            <Alert variant="success">Ya estás inscrito en este campeonato.</Alert>
            <PaymentStatus championshipId={championship.championshipId} />
          </>
        ) : (
          <>
            {error !== null && <Alert variant="danger">{error}</Alert>}
            <div className="d-flex justify-content-center">
              <Button className="min-height-44" onClick={() => void confirm()} disabled={submitting}>
                Confirmar inscripción
              </Button>
            </div>
          </>
        )
      }
    </QueryView>
  )
}

export const Registration = () => {
  const { client } = useApiRuntime()
  const navigate = useNavigate()
  const { state } = useSession()
  const homeFetcher = useCallback(() => client.getHome(), [client])
  const home = useApiQuery(homeFetcher)

  if (state.status === 'loading') return <Loading />
  const session = sessionOf(state)

  return (
    <Modal show centered onHide={() => navigate('/')} aria-labelledby="registration-title">
      <Modal.Header closeButton>
        <Modal.Title id="registration-title" as="h1" className="h4">
          Inscripción
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <QueryView query={home}>
          {({ championship }) =>
            championship === null ? (
              <Alert variant="info">Todavía no hay un próximo campeonato.</Alert>
            ) : (
              <>
                <ChampionshipSummary championship={championship} />
                {session === null ? <LoginPrompt /> : <RegistrationForm championship={championship} />}
              </>
            )
          }
        </QueryView>
      </Modal.Body>
    </Modal>
  )
}
