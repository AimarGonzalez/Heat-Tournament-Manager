import { Alert, Spinner } from 'react-bootstrap'
import type { QueryState } from '../api'

export const Loading = () => (
  <div className="text-center py-4" role="status">
    <Spinner animation="border" size="sm" className="me-2" />
    Cargando…
  </div>
)

type Props<T> = {
  readonly query: QueryState<T>
  readonly children: (data: T) => React.ReactNode
}

export const QueryView = <T,>({ query, children }: Props<T>) => {
  if (query.status === 'loading') return <Loading />
  if (query.status === 'error') return <Alert variant="danger">{query.message}</Alert>
  return <>{children(query.data)}</>
}
