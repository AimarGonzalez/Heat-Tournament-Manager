import { createMockDataset } from '../api/mockData'
import type { MockDataset } from '../api/mockData'
import { FIXED_NOW } from './clock'

export const dataset = (): MockDataset => createMockDataset(FIXED_NOW)

export const withoutLive = (source: MockDataset): MockDataset => ({
  ...source,
  championships: source.championships.map((championship) =>
    championship.status === 'in_progress' ? { ...championship, status: 'closed' as const } : championship,
  ),
})
