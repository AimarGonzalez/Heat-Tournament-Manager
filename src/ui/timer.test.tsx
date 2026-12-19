import { render } from '@testing-library/react'
import { SchedulerContext, useTicker } from './timer'
import type { Scheduler } from './timer'

const Probe = () => {
  useTicker(30_000)
  return null
}

describe('useTicker', () => {
  it('stops its scheduled job when the component unmounts', () => {
    let active = 0
    const scheduler: Scheduler = () => {
      active += 1
      return () => {
        active -= 1
      }
    }

    const { unmount } = render(
      <SchedulerContext.Provider value={scheduler}>
        <Probe />
      </SchedulerContext.Provider>,
    )
    expect(active).toBe(1)
    unmount()

    expect(active).toBe(0)
  })
})
