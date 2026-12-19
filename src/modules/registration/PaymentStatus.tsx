import { Badge } from 'react-bootstrap'
import { useCallback } from 'react'
import { useApiQuery, useApiRuntime } from '../../api'

type Props = { readonly championshipId: string }

export const PaymentStatus = ({ championshipId }: Props) => {
  const { client } = useApiRuntime()
  const fetcher = useCallback(() => client.getMyRegistration({ championshipId }), [client, championshipId])
  const query = useApiQuery(fetcher)
  if (query.status !== 'ready' || !query.data.registered) return null
  return (
    <p>
      Tu inscripción:{' '}
      <Badge bg={query.data.paid ? 'success' : 'warning'} text={query.data.paid ? undefined : 'dark'}>
        {query.data.paid ? 'Pagado' : 'Pendiente'}
      </Badge>
    </p>
  )
}
