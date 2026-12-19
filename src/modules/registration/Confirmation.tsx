import { useCallback } from 'react'
import { Alert } from 'react-bootstrap'
import { Link, useLocation } from 'react-router-dom'
import { useApiQuery, useApiRuntime } from '../../api'
import { QueryView } from '../../ui'
import { PaymentStatus } from './PaymentStatus'

type LocationState = { readonly registeredCount?: number } | null

const CountMessage = ({ count }: { readonly count: number }) => (
  <p className="fs-4">Ya sois {count} inscritos</p>
)

export const Confirmation = () => {
  const state = useLocation().state as LocationState
  const stateCount = state?.registeredCount
  const { client } = useApiRuntime()
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher)

  return (
    <>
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
      <Link to="/">Volver al inicio</Link>
    </>
  )
}
