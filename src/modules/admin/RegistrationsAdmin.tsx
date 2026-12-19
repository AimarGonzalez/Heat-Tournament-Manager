import { useCallback, useState } from 'react'
import { Alert, Button, Form, Table } from 'react-bootstrap'
import type { GetAdminOverviewResponse } from '@shared/api/contract'
import { useApiQuery, useApiRuntime } from '../../api'
import { QueryView } from '../../ui'

type Props = { readonly championshipId: string }

type Overview = GetAdminOverviewResponse

const unregistered = (overview: Overview) =>
  overview.players.filter(
    (player) => !overview.registrations.some((entry) => entry.playerId === player.playerId),
  )

const SOURCE_LABEL = { web: 'web', manual: 'manual' } as const

type PanelProps = {
  readonly championshipId: string
  readonly overview: Overview
  readonly busy: boolean
  readonly run: (action: () => Promise<{ readonly ok: boolean; readonly error?: { readonly message: string } }>) => Promise<void>
}

const Panel = ({ championshipId, overview, busy, run }: PanelProps) => {
  const { client } = useApiRuntime()
  const [toAdd, setToAdd] = useState('')
  const candidates = unregistered(overview)
  const nameOf = (playerId: string): string =>
    overview.players.find((player) => player.playerId === playerId)?.displayName ?? playerId
  const emailOf = (playerId: string): string =>
    overview.players.find((player) => player.playerId === playerId)?.email ?? ''

  const remove = (playerId: string) => {
    if (window.confirm(`¿Quitar la inscripción de ${nameOf(playerId)}?`)) {
      void run(() => client.removeRegistration({ championshipId, playerId }))
    }
  }

  return (
    <>
      {overview.registrations.length === 0 ? (
        <p className="text-muted">Nadie inscrito todavía.</p>
      ) : (
        <Table size="sm" striped aria-label="Inscripciones">
          <thead>
            <tr>
              <th>Jugador</th>
              <th>Email</th>
              <th>Origen</th>
              <th>Pagado</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {overview.registrations.map((entry) => (
              <tr key={entry.playerId}>
                <td>{nameOf(entry.playerId)}</td>
                <td>{emailOf(entry.playerId)}</td>
                <td>{SOURCE_LABEL[entry.source]}</td>
                <td>
                  <Form.Check
                    type="checkbox"
                    aria-label={`Pagado ${nameOf(entry.playerId)}`}
                    checked={entry.paid}
                    disabled={busy}
                    onChange={(event) =>
                      void run(() =>
                        client.setPaid({ championshipId, playerId: entry.playerId, paid: event.target.checked }),
                      )
                    }
                  />
                </td>
                <td>
                  <Button
                    size="sm"
                    variant="outline-danger"
                    disabled={busy}
                    aria-label={`Quitar ${nameOf(entry.playerId)}`}
                    onClick={() => remove(entry.playerId)}
                  >
                    Quitar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <Form
        className="d-flex align-items-end gap-2 mt-3"
        aria-label="Inscribir jugador"
        onSubmit={(event) => {
          event.preventDefault()
          if (toAdd !== '') {
            void run(() => client.adminRegister({ championshipId, playerId: toAdd }))
            setToAdd('')
          }
        }}
      >
        <Form.Group controlId="admin-register-player">
          <Form.Label>Inscribir jugador</Form.Label>
          <Form.Select value={toAdd} onChange={(event) => setToAdd(event.target.value)}>
            <option value="">Elige un jugador…</option>
            {candidates.map((player) => (
              <option key={player.playerId} value={player.playerId}>
                {player.displayName}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Button type="submit" disabled={busy || toAdd === ''}>
          Inscribir
        </Button>
      </Form>
    </>
  )
}

export const RegistrationsAdmin = ({ championshipId }: Props) => {
  const { client } = useApiRuntime()
  const [version, setVersion] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const fetcher = useCallback(() => client.getAdminOverview({ championshipId }), [client, championshipId])
  const query = useApiQuery(fetcher, version)

  const run: PanelProps['run'] = async (action) => {
    setBusy(true)
    const response = await action().finally(() => setBusy(false))
    setError(response.ok ? null : (response.error?.message ?? 'No se pudo completar la acción.'))
    setVersion((current) => current + 1)
  }

  return (
    <>
      {error !== null && <Alert variant="danger">{error}</Alert>}
      <QueryView query={query}>
        {(overview) => <Panel championshipId={championshipId} overview={overview} busy={busy} run={run} />}
      </QueryView>
    </>
  )
}
