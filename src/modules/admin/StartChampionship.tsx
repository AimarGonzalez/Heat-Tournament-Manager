import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Form, Modal } from 'react-bootstrap'
import { MAX_RACE_COUNT, MIN_RACE_COUNT } from '@shared/domain/championships'
import { useApiRuntime } from '../../api'

type Props = {
  readonly championshipId: string
  readonly onStarted: () => void
  readonly onClose: () => void
}

const DEFAULT_RACE_COUNT = 3

export const StartChampionship = ({ championshipId, onStarted, onClose }: Props) => {
  const { client } = useApiRuntime()
  const [raceCount, setRaceCount] = useState(String(DEFAULT_RACE_COUNT))
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      const response = await client.startChampionship({ championshipId, raceCount: Number(raceCount) })
      if (response.ok) {
        onClose()
        onStarted()
      } else setError(response.error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const close = () => {
    if (!submitting) onClose()
  }

  return (
    <Modal show onHide={close} centered backdrop={submitting ? 'static' : true} keyboard={!submitting} aria-labelledby="start-championship-title">
      <Form noValidate onSubmit={(event) => void submit(event)}>
        <Modal.Header closeButton={!submitting}>
          <Modal.Title id="start-championship-title">Iniciar campeonato</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group controlId="race-count">
            <Form.Label>Número de carreras</Form.Label>
            <Form.Control
              type="number"
              inputMode="numeric"
              min={MIN_RACE_COUNT}
              max={MAX_RACE_COUNT}
              required
              className="min-height-44"
              value={raceCount}
              onChange={(event) => setRaceCount(event.target.value)}
            />
          </Form.Group>
          {error !== null && (
            <Alert variant="danger" className="mt-3 mb-0">
              {error}
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer className="d-flex gap-2">
          <Button type="button" variant="outline-secondary" className="flex-fill min-height-44" disabled={submitting} onClick={close}>
            Cancelar
          </Button>
          <Button type="submit" variant="success" className="flex-fill min-height-44" disabled={submitting}>
            Iniciar
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
