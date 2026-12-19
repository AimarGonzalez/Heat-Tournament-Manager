import { useState } from 'react'
import { Alert, Button, Modal } from 'react-bootstrap'
import type { LiveChampionship } from '@shared/api/contract'
import { useApiRuntime } from '../../api'
import { playerNames } from '../live'
import { PendingList } from './PendingList'
import { describePending } from './pending'

type Props = {
  readonly live: LiveChampionship
  readonly isAdmin: boolean
  readonly onClosed: () => void
}

export const ClosingPanel = ({ live, isAdmin, onClosed }: Props) => {
  const { client } = useApiRuntime()
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const names = playerNames(live)
  const { closing } = live

  const close = async (force: boolean) => {
    setConfirming(false)
    const response = await client.closeChampionship({ championshipId: live.championshipId, force })
    if (response.ok) {
      setError(null)
      onClosed()
    } else setError(response.error.message)
  }

  return (
    <section aria-label="Cierre del campeonato" className="mt-4">
      <h2 className="h4">Cierre del campeonato</h2>
      <PendingList title="Resultados pendientes" items={describePending(closing.missingResults, names)} />
      <PendingList title="Posiciones sin validar" items={describePending(closing.unvalidatedPositions, names)} />
      {error !== null && <Alert variant="danger">{error}</Alert>}
      <div className="d-flex gap-2 mt-2">
        <Button disabled={!closing.participantCanClose} onClick={() => void close(false)}>
          Cerrar campeonato
        </Button>
        {isAdmin && (
          <Button variant="outline-danger" onClick={() => setConfirming(true)}>
            Forzar cierre
          </Button>
        )}
      </div>
      <Modal show={confirming} onHide={() => setConfirming(false)} aria-labelledby="force-close-title">
        <Modal.Header closeButton>
          <Modal.Title id="force-close-title">Forzar cierre</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Se cerrará el campeonato aunque falten resultados o validaciones. Esta acción no se puede deshacer.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={() => void close(true)}>
            Confirmar cierre forzado
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  )
}
