import type { Payload } from 'payload'

import type { Activity } from '@/payload-types'
import { addDays, amsterdamParts, weekdayOf } from '@/utilities/activities/schedule'

type ActivitySeed = Omit<Activity, 'id' | 'createdAt' | 'updatedAt' | 'tenant'>

/** Walk-in hours for the demo tenant: open every day, so "Nu open" has something to show. */
export const demoOpeningHours = ['1', '2', '3', '4', '5', '6', '0'].map((day) => ({
  day: day as '0',
  opens: '08:30',
  closes: day === '0' ? '17:00' : '22:00',
}))

// Amsterdam wall-clock time on `date` as an ISO instant, regardless of the server's time zone.
const amsterdamInstant = (date: string, time: string) => {
  const guess = new Date(`${date}T${time}:00Z`)
  const shownAs = amsterdamParts(guess).time
  const [h, m] = time.split(':').map(Number)
  const [sh, sm] = shownAs.split(':').map(Number)
  const offsetMinutes = (sh * 60 + sm - (h * 60 + m) + 1440) % 1440
  return new Date(guess.getTime() - offsetMinutes * 60000).toISOString()
}

/**
 * Demo activities, dated relative to the moment of seeding so the agenda always has upcoming
 * items: one-off events a few days out, weekly activities, a year-agenda item and an ongoing one.
 */
export const demoActivities = (now: Date = new Date()): ActivitySeed[] => {
  const today = amsterdamParts(now).date
  const inThreeDays = addDays(today, 3)
  const inTwoDays = addDays(today, 2)
  const year = Number(today.slice(0, 4))

  return [
    {
      title: 'Kienavond',
      slug: 'kienavond',
      _status: 'published',
      category: 'meet',
      summary: 'Tien rondes kienen met mooie prijzen uit het dorp en een hapje en een drankje aan de bar.',
      scheduleType: 'once',
      startsAt: amsterdamInstant(inThreeDays, '19:30'),
      endsAt: amsterdamInstant(inThreeDays, '22:30'),
      room: 'Grote zaal',
      organizer: 'Carnavalsvereniging',
      admission: 'tickets',
      price: 7.5,
      ticketUrl: 'https://example.com/weeztix-demo-kienavond',
      featured: true,
    },
    {
      title: 'Spelletjesmiddag',
      slug: 'spelletjesmiddag',
      _status: 'published',
      category: 'meet',
      summary: 'Schuif aan voor een potje kaarten, rummikub of een bordspel.',
      scheduleType: 'recurring',
      frequency: 'weekly',
      weekday: String(weekdayOf(inTwoDays)) as Activity['weekday'],
      startTime: '14:00',
      endTime: '16:00',
      room: 'Foyer',
      admission: 'free',
      labels: ['dementiaFriendly', 'seniors'],
    },
    {
      title: 'Judo voor kinderen',
      slug: 'judo-voor-kinderen',
      _status: 'published',
      category: 'sport',
      summary: 'Wekelijkse judoles voor kinderen van 6 tot 12 jaar.',
      scheduleType: 'recurring',
      frequency: 'weekly',
      weekday: '1',
      startTime: '18:00',
      endTime: '19:00',
      room: 'Sportzaal',
      organizer: 'Judoclub Altena',
      admission: 'club',
      externalUrl: 'https://example.com/judoclub',
      labels: ['kids'],
    },
    {
      title: 'Stamppottenbuffet',
      slug: 'stamppottenbuffet',
      _status: 'published',
      category: 'meet',
      summary: 'Samen aan tafel voor een ouderwets stamppottenbuffet.',
      scheduleType: 'month',
      month: '12',
      year,
      admission: 'register',
      price: 12.5,
      featured: true,
    },
    {
      title: 'Koffie en krant',
      slug: 'koffie-en-krant',
      _status: 'published',
      category: 'meet',
      summary: 'De koffie staat klaar en de krant ligt op tafel.',
      scheduleType: 'ongoing',
      scheduleNote: 'Elke dag tijdens openingstijden',
      room: 'Foyer',
      admission: 'walkIn',
    },
  ]
}

export async function seedActivities(payload: Payload, tenantID: number, now = new Date()) {
  for (const activity of demoActivities(now)) {
    await payload.create({
      collection: 'activities',
      data: { ...activity, tenant: tenantID },
    })
  }
}
