import type { PublicChampionship } from '@shared/api/contract'

type Props = { readonly championship: PublicChampionship }

export const ChampionshipSummary = ({ championship }: Props) => (
  <section className="mb-3">
    <h2 className="h4">{championship.name}</h2>
    <ul>
      {championship.dates.map((entry) => (
        <li key={entry.dateId}>
          {entry.date} · {entry.startTime} · {entry.circuit}
        </li>
      ))}
    </ul>
  </section>
)
