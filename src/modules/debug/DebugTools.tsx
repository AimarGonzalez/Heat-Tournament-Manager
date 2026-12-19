import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { useApiRuntime } from '../../api'
import { sessionOf, useSession } from '../identity'
import { useDebug } from './debugContext'

type Props = { readonly onGenerated: () => void }

const DEFAULT_PLAYER_COUNT = 8

export const DebugTools = ({ onGenerated }: Props) => {
  const { debug } = useDebug()
  const { state } = useSession()
  const { client } = useApiRuntime()
  const [playerCount, setPlayerCount] = useState(String(DEFAULT_PLAYER_COUNT))
  const [fillResults, setFillResults] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generated, setGenerated] = useState<string | null>(null)

  if (!debug || sessionOf(state)?.isAdmin !== true) return null

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const response = await client.generateDebugChampionship({
      playerCount: Number(playerCount),
      fillResults,
    })
    if (response.ok) {
      setError(null)
      setGenerated(response.data.championshipId)
      onGenerated()
    } else {
      setGenerated(null)
      setError(response.error.message)
    }
  }

  return (
    <section aria-label="Herramientas de debug" className="border border-warning rounded p-3 mt-4">
      <h2 className="h5">Herramientas de debug</h2>
      <Form onSubmit={(event) => void submit(event)} className="d-flex align-items-end gap-3 flex-wrap">
        <Form.Group controlId="debug-player-count">
          <Form.Label>Número de jugadores</Form.Label>
          <Form.Control
            type="number"
           
            value={playerCount}
            onChange={(event) => setPlayerCount(event.target.value)}
          />
        </Form.Group>
        <Form.Check
          type="checkbox"
          id="debug-fill-results"
          label="Rellenar resultados"
          checked={fillResults}
          onChange={(event) => setFillResults(event.target.checked)}
        />
        <Button type="submit" variant="warning">
          Generar campeonato de prueba
        </Button>
      </Form>
      {generated !== null && <Alert variant="success" className="mt-3 mb-0">Campeonato de prueba generado: {generated}</Alert>}
      {error !== null && <Alert variant="danger" className="mt-3 mb-0">{error}</Alert>}
    </section>
  )
}
