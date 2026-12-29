import { describe, expect, it } from 'vitest'
import { championshipDatesTable } from './tables'

describe('championshipDatesTable', () => {
  it('is stored in the sheet named Events with eventId as its id column', () => {
    expect(championshipDatesTable.name).toBe('Events')
    expect(Object.keys(championshipDatesTable.columns)).toContain('eventId')
    expect(Object.keys(championshipDatesTable.columns)).not.toContain('dateId')
  })
})
