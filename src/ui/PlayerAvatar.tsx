type Props = { readonly url: string; readonly size?: number }

export const PlayerAvatar = ({ url, size = 32 }: Props) =>
  url === '' ? (
    <i className="bi bi-person-circle text-secondary" style={{ fontSize: size }} aria-hidden="true" />
  ) : (
    <img src={url} alt="" width={size} height={size} className="rounded-circle" />
  )
