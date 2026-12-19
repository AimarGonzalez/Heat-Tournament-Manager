import { useHome } from './homeContext'

export const useHasLive = (): boolean => {
  const { query } = useHome()
  return query.status === 'ready' && query.data.live !== null
}
