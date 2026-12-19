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

const CountFromHome = () => {
  const { client } = useApiRuntime()
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher)
  return <QueryView query={query}>{({ registeredPlayers }) => <CountMessage count={registeredPlayers.length} />}</QueryView>
}

const OwnPayment = () => {
  const { client } = useApiRuntime()
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher)
  if (query.status !== 'ready' || query.data.championship === null) return null
  return <PaymentStatus championshipId={query.data.championship.championshipId} />
}

export const Confirmation = () => {
  const state = useLocation().state as LocationState
  const count = state?.registeredCount
  return (
    <>
      <Alert variant="success">¡Inscripción confirmada!</Alert>
      {count === undefined ? <CountFromHome /> : <CountMessage count={count} />}
      <OwnPayment />
      <Link to="/">Volver al inicio</Link>
    </>
  )
}
