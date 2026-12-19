import type { Activity, Tenant } from '@/payload-types'

import { amsterdamParts, nextOccurrences, TIME_ZONE } from './schedule'

const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']

// Europe/Amsterdam definition so calendar apps that need VTIMEZONE (Outlook) read the times right.
const VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  `TZID:${TIME_ZONE}`,
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
]

const escapeText = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Lines longer than 75 octets are folded, as RFC 5545 requires. */
const fold = (line: string) => {
  const parts: string[] = []
  let rest = line
  while (Buffer.byteLength(rest) > 75) {
    let cut = 75
    while (Buffer.byteLength(rest.slice(0, cut)) > 75) cut--
    parts.push(rest.slice(0, cut))
    rest = ' ' + rest.slice(cut)
  }
  parts.push(rest)
  return parts.join('\r\n')
}

const local = (date: string, time: string) => `${date.replace(/-/g, '')}T${time.replace(':', '')}00`

const addHours = (time: string, hours: number) => {
  const [h, m] = time.split(':').map(Number)
  return `${String(Math.min(h + hours, 23)).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** An iCalendar file for the activity: one event, repeating for recurring activities. */
export const buildIcs = (activity: Activity, tenant: Tenant, now: Date = new Date()): string | null => {
  const today = amsterdamParts(now).date
  const [first] = nextOccurrences(activity, today, 1)
  if (!first) return null

  const start = first.startTime
  const end = first.endTime ?? (start ? addHours(start, 2) : undefined)

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${escapeText(tenant.name)}//Agenda//NL`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...VTIMEZONE,
    'BEGIN:VEVENT',
    `UID:activity-${activity.id}@${tenant.domain ?? tenant.slug}`,
    `DTSTAMP:${now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    start ? `DTSTART;TZID=${TIME_ZONE}:${local(first.date, start)}` : `DTSTART;VALUE=DATE:${first.date.replace(/-/g, '')}`,
    ...(start && end ? [`DTEND;TZID=${TIME_ZONE}:${local(first.date, end)}`] : []),
    `SUMMARY:${escapeText(activity.title)}`,
    ...(activity.summary ? [`DESCRIPTION:${escapeText(activity.summary)}`] : []),
    `LOCATION:${escapeText([activity.room, tenant.name, tenant.contactInfo?.address].filter(Boolean).join(', '))}`,
    ...(tenant.domain ? [`URL:https://${tenant.domain}/agenda/${activity.slug}`] : []),
  ]

  if (activity.scheduleType === 'recurring' && activity.weekday) {
    const day = BYDAY[Number(activity.weekday)]
    const until = activity.validUntil
      ? `;UNTIL=${amsterdamParts(activity.validUntil).date.replace(/-/g, '')}T225959Z`
      : ''
    if (activity.frequency === 'monthly') {
      const nth = activity.weekOfMonth === 'last' ? '-1' : (activity.weekOfMonth ?? '1')
      lines.push(`RRULE:FREQ=MONTHLY;BYDAY=${nth}${day}${until}`)
    } else {
      const interval = activity.frequency === 'biweekly' ? ';INTERVAL=2' : ''
      lines.push(`RRULE:FREQ=WEEKLY${interval};BYDAY=${day}${until}`)
    }
  }

  lines.push('END:VEVENT', 'END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
