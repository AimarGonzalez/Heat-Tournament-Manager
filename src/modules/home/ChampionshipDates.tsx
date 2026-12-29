import { ListGroup } from 'react-bootstrap'
import type { PublicChampionshipDate } from '@shared/api/contract'

type Props = { readonly dates: readonly PublicChampionshipDate[] }

export const ChampionshipDates = ({ dates }: Props) => (
  <ListGroup className="mb-3">
    {dates.map((entry) => (
      <ListGroup.Item key={entry.eventId}>
        <strong>{entry.date}</strong> · {entry.startTime}–{entry.endTime} · Circuito: {entry.circuit}
        {entry.location !== null && (
          <>
            {' '}
            · {entry.location.name} ({entry.location.address}){' '}
            <a href={entry.location.mapsUrl} target="_blank" rel="noreferrer">
              Ver en Maps
            </a>
          </>
        )}
      </ListGroup.Item>
    ))}
  </ListGroup>
)
