import { MONTHS, WEEKDAYS } from './constants'

// All dates here are calendar dates in Europe/Amsterdam written as YYYY-MM-DD, and times as
// HH:mm. Working with plain strings keeps the server's own time zone out of the picture: the
// app may run in UTC while every activity happens in Altena.

export const TIME_ZONE = 'Europe/Amsterdam'

export type ScheduleSource = {
  scheduleType?: 'once' | 'recurring' | 'month' | 'ongoing' | null
  startsAt?: string | null
  endsAt?: string | null
  frequency?: 'weekly' | 'biweekly' | 'monthly' | null
  weekday?: string | null
  weekOfMonth?: string | null
  startTime?: string | null
  endTime?: string | null
  validFrom?: string | null
  validUntil?: string | null
  month?: string | null
  year?: number | null
  scheduleNote?: string | null
}

export type Occurrence = {
  date: string
  startTime?: string
  endTime?: string
}

const partsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Calendar date and time of an instant, as seen in Amsterdam. */
export const amsterdamParts = (instant: Date | string): { date: string; time: string } => {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(new Date(instant)).map((p) => [p.type, p.value]),
  )
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` }
}

export const todayInAmsterdam = (now: Date = new Date()) => amsterdamParts(now).date

const toUTC = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

const fromUTC = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export const addDays = (date: string, days: number) => fromUTC(toUTC(date) + days * 86400000)

export const daysBetween = (from: string, to: string) => Math.round((toUTC(to) - toUTC(from)) / 86400000)

/** 0 = Sunday, like Date#getDay. */
export const weekdayOf = (date: string) => new Date(toUTC(date)).getUTCDay()

/** Monday of the week that contains `date`. */
export const startOfWeek = (date: string) => addDays(date, -((weekdayOf(date) + 6) % 7))

export const endOfMonth = (date: string) => {
  const [y, m] = date.split('-').map(Number)
  return fromUTC(Date.UTC(y, m, 0))
}

const normaliseTime = (time?: string | null) => {
  if (!time) return undefined
  const match = /^(\d{1,2})[:.](\d{2})$/.exec(time.trim())
  if (!match) return undefined
  return `${match[1].padStart(2, '0')}:${match[2]}`
}

/** "14:00" -> "14.00", the Dutch way of writing times. */
export const formatTime = (time?: string) => (time ? time.replace(':', '.') : '')

export const formatTimeRange = (start?: string, end?: string) =>
  start ? (end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start)) : ''

const dateOnly = (value?: string | null) => (value ? amsterdamParts(value).date : undefined)

const matchesRecurring = (source: ScheduleSource, date: string) => {
  if (source.weekday === null || source.weekday === undefined) return false
  if (weekdayOf(date) !== Number(source.weekday)) return false

  if (source.frequency === 'biweekly') {
    const anchor = dateOnly(source.validFrom) ?? '2024-01-01'
    const diff = daysBetween(anchor, date)
    return Math.floor(diff / 7) % 2 === 0
  }

  if (source.frequency === 'monthly') {
    const day = Number(date.slice(8, 10))
    if (source.weekOfMonth === 'last') return day + 7 > Number(endOfMonth(date).slice(8, 10))
    return Math.ceil(day / 7) === Number(source.weekOfMonth ?? '1')
  }

  return true
}

/** Every date (inclusive range) on which the activity takes place. */
export const occurrencesBetween = (source: ScheduleSource, from: string, to: string): Occurrence[] => {
  if (source.scheduleType === 'once') {
    if (!source.startsAt) return []
    const start = amsterdamParts(source.startsAt)
    if (start.date < from || start.date > to) return []
    const end = source.endsAt ? amsterdamParts(source.endsAt) : undefined
    return [
      {
        date: start.date,
        startTime: start.time,
        endTime: end && end.date === start.date ? end.time : undefined,
      },
    ]
  }

  if (source.scheduleType === 'recurring') {
    const validFrom = dateOnly(source.validFrom)
    const validUntil = dateOnly(source.validUntil)
    const first = validFrom && validFrom > from ? validFrom : from
    const last = validUntil && validUntil < to ? validUntil : to
    const result: Occurrence[] = []
    for (let date = first; date <= last; date = addDays(date, 1)) {
      if (matchesRecurring(source, date)) {
        result.push({
          date,
          startTime: normaliseTime(source.startTime),
          endTime: normaliseTime(source.endTime),
        })
      }
    }
    return result
  }

  return []
}

/** The next `count` dates from `from` on, looking at most `horizonDays` ahead. */
export const nextOccurrences = (source: ScheduleSource, from: string, count: number, horizonDays = 400) =>
  occurrencesBetween(source, from, addDays(from, horizonDays)).slice(0, count)

/** Year and month (1-12) the activity belongs to in a year agenda, if it has one. */
export const agendaMonth = (source: ScheduleSource): { year: number; month: number } | null => {
  if (source.scheduleType === 'month' && source.year && source.month) {
    return { year: source.year, month: Number(source.month) }
  }
  if (source.scheduleType === 'once' && source.startsAt) {
    const { date } = amsterdamParts(source.startsAt)
    return { year: Number(date.slice(0, 4)), month: Number(date.slice(5, 7)) }
  }
  return null
}

const weekdayLabel = (value?: string | null) =>
  WEEKDAYS.find((d) => d.value === value)?.label.toLowerCase() ?? ''

const ordinal: Record<string, string> = { '1': 'eerste', '2': 'tweede', '3': 'derde', '4': 'vierde', last: 'laatste' }

/** Human description of when an activity takes place, e.g. "Elke dinsdag, 14.00 – 16.00". */
export const describeSchedule = (source: ScheduleSource): string => {
  if (source.scheduleNote) return source.scheduleNote

  switch (source.scheduleType) {
    case 'once': {
      if (!source.startsAt) return ''
      const [occurrence] = occurrencesBetween(source, '0000-01-01', '9999-12-31')
      if (!occurrence) return ''
      const range = formatTimeRange(occurrence.startTime, occurrence.endTime)
      return `${formatDateLong(occurrence.date, true)}${range ? `, ${range}` : ''}`
    }
    case 'recurring': {
      const day = weekdayLabel(source.weekday)
      const time = formatTimeRange(normaliseTime(source.startTime), normaliseTime(source.endTime))
      let text = `Elke ${day}`
      if (source.frequency === 'biweekly') text = `Om de week op ${day}`
      if (source.frequency === 'monthly') text = `Elke ${ordinal[source.weekOfMonth ?? '1']} ${day} van de maand`
      return time ? `${text}, ${time}` : text
    }
    case 'month':
      return source.month && source.year ? `${MONTHS[Number(source.month) - 1]} ${source.year}` : ''
    default:
      return 'Doorlopend'
  }
}

const longDate = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const longDateYear = new Intl.DateTimeFormat('nl-NL', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "dinsdag 12 januari" (optionally with the year). */
export const formatDateLong = (date: string, withYear = false) =>
  (withYear ? longDateYear : longDate).format(new Date(toUTC(date)))

export const dateBadge = (date: string) => ({
  weekday: WEEKDAYS.find((d) => Number(d.value) === weekdayOf(date))?.short ?? '',
  day: String(Number(date.slice(8, 10))),
  month: MONTHS[Number(date.slice(5, 7)) - 1].slice(0, 3),
})

export const sortOccurrences = <T extends { occurrence: Occurrence }>(items: T[]) =>
  [...items].sort((a, b) =>
    `${a.occurrence.date} ${a.occurrence.startTime ?? '99:99'}`.localeCompare(
      `${b.occurrence.date} ${b.occurrence.startTime ?? '99:99'}`,
    ),
  )

// ── Opening hours ──────────────────────────────────────────────────────────────────

export type OpeningHoursRow = {
  day?: string | null
  opens?: string | null
  closes?: string | null
  note?: string | null
}

export type OpenStatus =
  | { state: 'open'; closes: string }
  | { state: 'later'; opens: string }
  | { state: 'closed'; next?: { day: string; opens: string } }
  | { state: 'unknown' }

/** Whether the building is open right now, from the tenant's opening hours. */
export const getOpenStatus = (rows: OpeningHoursRow[] | null | undefined, now: Date = new Date()): OpenStatus => {
  const hours = (rows ?? [])
    .map((row) => ({ day: row.day, opens: normaliseTime(row.opens), closes: normaliseTime(row.closes) }))
    .filter((row): row is { day: string; opens: string; closes: string } =>
      Boolean(row.day !== null && row.day !== undefined && row.opens && row.closes),
    )
  if (!hours.length) return { state: 'unknown' }

  const { date, time } = amsterdamParts(now)
  const today = String(weekdayOf(date))
  const todays = hours.filter((h) => h.day === today).sort((a, b) => a.opens.localeCompare(b.opens))

  const current = todays.find((h) => h.opens <= time && time < h.closes)
  if (current) return { state: 'open', closes: current.closes }

  const later = todays.find((h) => h.opens > time)
  if (later) return { state: 'later', opens: later.opens }

  for (let i = 1; i <= 7; i++) {
    const day = String(weekdayOf(addDays(date, i)))
    const next = hours.filter((h) => h.day === day).sort((a, b) => a.opens.localeCompare(b.opens))[0]
    if (next) {
      const label = i === 1 ? 'morgen' : (WEEKDAYS.find((d) => d.value === day)?.label.toLowerCase() ?? '')
      return { state: 'closed', next: { day: label, opens: next.opens } }
    }
  }
  return { state: 'closed' }
}

export const describeOpenStatus = (status: OpenStatus): string | null => {
  switch (status.state) {
    case 'open':
      return `Nu open tot ${formatTime(status.closes)}`
    case 'later':
      return `Vandaag open vanaf ${formatTime(status.opens)}`
    case 'closed':
      return status.next ? `Nu gesloten · ${status.next.day} open vanaf ${formatTime(status.next.opens)}` : 'Nu gesloten'
    default:
      return null
  }
}
