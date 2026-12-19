import { useCallback, useState } from 'react'
import { Form, ListGroup } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { HistoryEntry, Podium, PublicPlayer, PublicSeason } from '@shared/api/contract'
import { useApiQuery, useApiRuntime } from '../../api'
import { QueryView } from '../../ui'

const names = (players: readonly PublicPlayer[]): string =>
  players.map((player) => player.displayName).join(', ') || '—'

export const PodiumSummary = ({ podium }: { readonly podium: Podium }) => (
  <ul className="list-unstyled mb-0 small">
    <li>Oro: {names(podium.gold)}</li>
    <li>Plata: {names(podium.silver)}</li>
    <li>Bronce: {names(podium.bronze)}</li>
  </ul>
)

const HistoryList = ({ championships }: { readonly championships: readonly HistoryEntry[] }) =>
  championships.length === 0 ? (
    <p className="text-muted">Todavía no hay campeonatos terminados en esta temporada.</p>
  ) : (
    <ListGroup as="ul" aria-label="Campeonatos terminados">
      {championships.map((entry) => (
        <ListGroup.Item as="li" key={entry.championshipId}>
          <Link to={`/historial/${entry.championshipId}`} className="fw-bold">
            {entry.name}
          </Link>
          <PodiumSummary podium={entry.podium} />
        </ListGroup.Item>
      ))}
    </ListGroup>
  )

type SeasonHistoryProps = { readonly seasonId: string | null }

const SeasonHistory = ({ seasonId }: SeasonHistoryProps) => {
  const { client } = useApiRuntime()
  const fetcher = useCallback(
    () => client.getHistory(seasonId === null ? {} : { seasonId }),
    [client, seasonId],
  )
  const query = useApiQuery(fetcher)
  return <QueryView query={query}>{({ championships }) => <HistoryList championships={championships} />}</QueryView>
}

type SelectorProps = {
  readonly seasons: readonly PublicSeason[]
  readonly selected: string | null
  readonly onSelect: (seasonId: string) => void
}

const SeasonSelector = ({ seasons, selected, onSelect }: SelectorProps) => (
  <Form.Group controlId="history-season" className="mb-3 w-auto">
    <Form.Label>Temporada</Form.Label>
    <Form.Select value={selected ?? ''} onChange={(event) => onSelect(event.target.value)}>
      {seasons.map((season) => (
        <option key={season.seasonId} value={season.seasonId}>
          {season.name}
        </option>
      ))}
    </Form.Select>
  </Form.Group>
)

export const History = () => {
  const { client } = useApiRuntime()
  const [choice, setChoice] = useState<string | null>(null)
  const fetcher = useCallback(() => client.getTrophyRoom({}), [client])
  const seasons = useApiQuery(fetcher)
  return (
    <>
      <h1>Historial</h1>
      <QueryView query={seasons}>
        {(room) => {
          const selected = choice ?? room.season?.seasonId ?? null
          return (
            <>
              <SeasonSelector seasons={room.seasons} selected={selected} onSelect={setChoice} />
              <SeasonHistory seasonId={selected} />
            </>
          )
        }}
      </QueryView>
    </>
  )
}
