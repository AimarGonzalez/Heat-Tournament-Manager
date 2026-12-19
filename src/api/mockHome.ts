import type { GetHomeResponse } from '@shared/api/contract'
import { createRequestHandler } from '../../backend/src/http/router'
import { createMockDeps } from './mockDeps'
import type { MockDataset } from './mockData'

export const mockHome = (dataset: MockDataset, now: Date): GetHomeResponse => {
  const handle = createRequestHandler(createMockDeps({ dataset, now: () => now, random: () => 0.5 }))
  const response = handle({ method: 'POST', action: 'getHome', payload: {} })
  if (!response.ok) throw new Error(`Scenario home failed: ${response.error.message}`)
  return response.data as GetHomeResponse
}
