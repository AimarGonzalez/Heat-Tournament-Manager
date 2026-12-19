export const parseJwtExpiry = (token: string): number | null => {
  const payload = token.split('.')[1]
  if (payload === undefined) return null
  try {
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const { exp } = JSON.parse(json) as { exp?: unknown }
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

export const isExpired = (token: string, nowMs: number): boolean => {
  const expiry = parseJwtExpiry(token)
  return expiry !== null && expiry <= nowMs
}
