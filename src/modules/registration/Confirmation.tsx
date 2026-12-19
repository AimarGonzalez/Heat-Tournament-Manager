import { useCallback } from 'react'
import { Alert, Button, Modal } from 'react-bootstrap'
import { useLocation, useNavigate } from 'react-router-dom'
import { useApiQuery, useApiRuntime } from '../../api'
import { QueryView } from '../../ui'
import { PaymentStatus } from './PaymentStatus'

type LocationState = { readonly registeredCount?: number } | null

const CountMessage = ({ count }: { readonly count: number }) => (
  <p className="fs-4">Ya sois {count} inscritos</p>
)

export const Confirmation = () => {
  const navigate = useNavigate()
  const close = () => navigate('/')
  const state = useLocation().state as LocationState
  const stateCount = state?.registeredCount
  const { client } = useApiRuntime()
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher)

  return (
    <Modal show centered onHide={close} aria-labelledby="confirmation-title">
      <Modal.Header closeButton>
        <Modal.Title id="confirmation-title" as="h1" className="h4">
          Inscripción
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Alert variant="success">¡Inscripción confirmada!</Alert>
        {stateCount !== undefined && <CountMessage count={stateCount} />}
        <QueryView query={query}>
          {({ championship, registeredPlayers }) => (
            <>
              {stateCount === undefined && <CountMessage count={registeredPlayers.length} />}
              {championship !== null && <PaymentStatus championshipId={championship.championshipId} />}
            </>
          )}
        </QueryView>
        <div className="d-flex justify-content-center">
          <Button className="min-height-44" onClick={close}>
            Cerrar
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  )
}
