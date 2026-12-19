import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { useApiRuntime } from '../../api'

type Props = {
  readonly championshipId: string
  readonly onStarted: () => void
}

const DEFAULT_RACE_COUNT = 3

export const StartChampionship = ({ championshipId, onStarted }: Props) => {
  const { client } = useApiRuntime()
  const [raceCount, setRaceCount] = useState(String(DEFAULT_RACE_COUNT))
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    const response = await client.startChampionship({ championshipId, raceCount: Number(raceCount) })
    setSubmitting(false)
    if (response.ok) {
      setError(null)
      onStarted()
    } else setError(response.error.message)
  }

  return (
    <Form onSubmit={(event) => void submit(event)} className="d-flex align-items-end gap-2 mb-3">
      <Form.Group controlId="race-count">
        <Form.Label>Número de carreras</Form.Label>
        <Form.Control
          type="number"
         
          value={raceCount}
          onChange={(event) => setRaceCount(event.target.value)}
        />
      </Form.Group>
      <Button type="submit" variant="success" disabled={submitting}>
        Iniciar campeonato
      </Button>
      {error !== null && <Alert variant="danger" className="mb-0">{error}</Alert>}
    </Form>
  )
}
