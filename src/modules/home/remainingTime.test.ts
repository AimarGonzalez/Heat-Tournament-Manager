import { dateStart, nextStart, remainingTime } from './remainingTime'

const dateEntry = (date: string, startTime: string) => ({
  eventId: date,
  date,
  startTime,
  endTime: '22:00',
  circuit: 'Monza',
  location: null,
})

describe('remainingTime', () => {
  it('splits the difference into days, hours, minutes and seconds', () => {
    const now = new Date('2030-01-01T00:00:00')
    const target = new Date('2030-01-03T04:05:06')

    expect(remainingTime(target, now)).toEqual({ days: 2, hours: 4, minutes: 5, seconds: 6 })
  })

  it('returns zeros once the target has passed', () => {
    const target = new Date('2030-01-01T00:00:00')

    expect(remainingTime(target, new Date('2030-01-02T00:00:00'))).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    })
  })
})

describe('dateStart', () => {
  it('combines the day and the start time', () => {
    expect(dateStart({ date: '2030-05-10', startTime: '18:30' })).toEqual(new Date('2030-05-10T18:30:00'))
  })

  it('returns null for an unreadable start time', () => {
    expect(dateStart({ date: '2030-05-10', startTime: '' })).toBeNull()
  })
})

describe('nextStart', () => {
  it('picks the earliest start that is still in the future', () => {
    const dates = [dateEntry('2030-02-01', '18:00'), dateEntry('2030-01-10', '18:00'), dateEntry('2029-12-01', '18:00')]

    expect(nextStart(dates, new Date('2030-01-01T00:00:00'))).toEqual(new Date('2030-01-10T18:00:00'))
  })

  it('returns null when every date has passed', () => {
    expect(nextStart([dateEntry('2029-12-01', '18:00')], new Date('2030-01-01T00:00:00'))).toBeNull()
  })
})
