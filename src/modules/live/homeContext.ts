import { createContext, useContext } from 'react'
import type { GetHomeResponse } from '@shared/api/contract'
import type { QueryState } from '../../api'

export type HomeData = {
  readonly query: QueryState<GetHomeResponse>
  readonly refresh: () => void
}

export const HomeContext = createContext<HomeData | null>(null)

export const useHome = (): HomeData => {
  const value = useContext(HomeContext)
  if (value === null) throw new Error('useHome must be used inside a HomeProvider')
  return value
}
