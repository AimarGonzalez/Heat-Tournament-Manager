type Props = {
  readonly title: string
  readonly items: readonly string[]
}

export const PendingList = ({ title, items }: Props) => (
  <section aria-label={title} className="mb-2">
    <h3 className="h6">{title}</h3>
    {items.length === 0 ? (
      <p className="text-muted mb-0">Nada pendiente.</p>
    ) : (
      <ul className="mb-0">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    )}
  </section>
)
