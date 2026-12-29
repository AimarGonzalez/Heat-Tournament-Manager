import type { PublicChampionship } from '@shared/api/contract'

type Props = { readonly championship: PublicChampionship }

export const ChampionshipSummary = ({ championship }: Props) => (
  <section className="mb-3">
    <h2 className="h5">{championship.name}</h2>
    <ul>
      {championship.dates.map((entry) => (
        <li key={entry.eventId}>
          {entry.date} · {entry.startTime}
        </li>
      ))}
    </ul>
  </section>
)
