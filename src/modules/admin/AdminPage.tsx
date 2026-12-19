import { useState } from 'react'
import { Alert, Form } from 'react-bootstrap'
import type { GetHomeResponse } from '@shared/api/contract'
import { Loading, QueryView } from '../../ui'
import { sessionOf, useSession } from '../identity'
import { useHome } from '../live'
import { RegistrationsAdmin } from './RegistrationsAdmin'

type Option = { readonly championshipId: string; readonly name: string }

const knownChampionships = ({ championship, live, lastFinished }: GetHomeResponse): readonly Option[] =>
  [championship, live, lastFinished]
    .filter((entry) => entry !== null)
    .filter((entry, index, all) => all.findIndex((other) => other.championshipId === entry.championshipId) === index)
    .map(({ championshipId, name }) => ({ championshipId, name }))

const ChampionshipPicker = ({ options }: { readonly options: readonly Option[] }) => {
  const [selected, setSelected] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const championshipId = typed.trim() !== '' ? typed.trim() : (selected ?? options[0]?.championshipId ?? '')
  return (
    <>
      <div className="d-flex gap-3 mb-3">
        <Form.Group controlId="admin-championship">
          <Form.Label>Campeonato</Form.Label>
          <Form.Select value={selected ?? options[0]?.championshipId ?? ''} onChange={(event) => setSelected(event.target.value)}>
            {options.map((option) => (
              <option key={option.championshipId} value={option.championshipId}>
                {option.name}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group controlId="admin-championship-id">
          <Form.Label>Otro campeonato (ID)</Form.Label>
          <Form.Control value={typed} onChange={(event) => setTyped(event.target.value)} />
        </Form.Group>
      </div>
      {championshipId !== '' && <RegistrationsAdmin championshipId={championshipId} />}
    </>
  )
}

export const AdminPage = () => {
  const { state } = useSession()
  const { query } = useHome()
  const session = sessionOf(state)

  if (state.status === 'loading') return <Loading />
  if (session === null || !session.isAdmin) {
    return <Alert variant="info">Esta página es solo para administradores.</Alert>
  }
  return (
    <>
      <h1>Administración</h1>
      <QueryView query={query}>{(home) => <ChampionshipPicker options={knownChampionships(home)} />}</QueryView>
    </>
  )
}
