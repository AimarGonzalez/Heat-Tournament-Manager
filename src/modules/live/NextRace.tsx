import { Alert } from 'react-bootstrap'
import type { LiveNextRace } from '@shared/api/contract'

type Props = { readonly nextRace: LiveNextRace | null }

export const NextRace = ({ nextRace }: Props) => (
  <section aria-label="Siguiente carrera" className="mb-4">
    <h2 className="h4">Siguiente carrera</h2>
    {nextRace === null ? (
      <Alert variant="secondary">No quedan carreras por disputar.</Alert>
    ) : (
      <p>
        <strong>Carrera {nextRace.raceNumber}</strong>
        {nextRace.date !== null && (
          <>
            {' '}
            · {nextRace.date.date} · {nextRace.date.startTime} · Circuito: {nextRace.date.circuit}
          </>
        )}
      </p>
    )}
  </section>
)
