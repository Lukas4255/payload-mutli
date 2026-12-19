import Link from 'next/link'
import React from 'react'

import type { ActivitiesUpcomingBlock as Props, Tenant } from '@/payload-types'
import { ActivityCard, SectionHeading } from '@/components/Activities'
import { getPublishedActivities, occurrencesInRange } from '@/utilities/activities/queries'
import { addDays, amsterdamParts } from '@/utilities/activities/schedule'
import { blockTenant } from './tenant'

const periodDays = { week: 7, twoWeeks: 14, month: 31 } as const

export const ActivitiesUpcomingComponent = async ({
  eyebrow,
  heading,
  period,
  limit,
  category,
  onePerActivity,
  tenant: tenantProp,
}: Props & { tenant?: Tenant }) => {
  const tenant = await blockTenant(tenantProp)
  if (!tenant) return null

  const now = amsterdamParts(new Date())
  const days = periodDays[period ?? 'week'] ?? 7
  const activities = (await getPublishedActivities(tenant.id)).filter(
    (a) => !category || a.category === category,
  )

  const seen = new Set<number>()
  const items = occurrencesInRange(activities, now.date, addDays(now.date, days - 1))
    // Leave out what already finished today
    .filter(({ occurrence }) => {
      if (occurrence.date !== now.date) return true
      const until = occurrence.endTime ?? occurrence.startTime
      return !until || until > now.time
    })
    .filter(({ activity }) => {
      if (onePerActivity === false) return true
      if (seen.has(activity.id)) return false
      seen.add(activity.id)
      return true
    })
    .slice(0, limit ?? 8)

  return (
    <section className="container flex flex-col gap-8" data-testid="activities-upcoming">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow={eyebrow} heading={heading} />
        <Link href="/agenda" className="font-semibold text-foreground underline-offset-4 hover:underline">
          Hele agenda bekijken →
        </Link>
      </div>
      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ activity, occurrence }) => (
            <ActivityCard key={`${activity.id}-${occurrence.date}`} activity={activity} occurrence={occurrence} />
          ))}
        </div>
      ) : (
        <p className="rounded-3xl bg-white p-6 text-lg">
          Er staat deze periode nog niets gepland. Kijk in de <Link className="underline" href="/agenda">agenda</Link> of loop gewoon binnen.
        </p>
      )}
    </section>
  )
}
