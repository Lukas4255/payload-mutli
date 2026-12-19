import Link from 'next/link'
import React from 'react'

import type { ActivitiesTodayBlock as Props, Tenant } from '@/payload-types'
import { activityHref, admissionText } from '@/components/Activities'
import { categoryLabel } from '@/utilities/activities/constants'
import { getPublishedActivities, occurrencesInRange } from '@/utilities/activities/queries'
import { addDays, amsterdamParts, formatDateLong, formatTime } from '@/utilities/activities/schedule'
import { blockTenant } from './tenant'

export const ActivitiesTodayComponent = async ({ heading, emptyText, tenant: tenantProp }: Props & { tenant?: Tenant }) => {
  const tenant = await blockTenant(tenantProp)
  if (!tenant) return null

  const { date: today } = amsterdamParts(new Date())
  const activities = await getPublishedActivities(tenant.id)
  const todays = occurrencesInRange(activities, today, today)
  const upcoming = todays.length ? [] : occurrencesInRange(activities, addDays(today, 1), addDays(today, 14)).slice(0, 3)

  return (
    <section className="bg-foreground text-white" data-testid="activities-today">
      <div className="container flex flex-col gap-6 py-8 lg:flex-row lg:items-center">
        <div className="shrink-0 lg:w-64">
          <p className="text-sm font-semibold text-[#009F8E]">• Vandaag · {formatDateLong(today)}</p>
          {heading && <h2 className="font-heading text-3xl font-semibold">{heading}</h2>}
        </div>

        {todays.length > 0 ? (
          <ul className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {todays.map(({ activity, occurrence }) => (
              <li key={`${activity.id}-${occurrence.date}`}>
                <Link
                  href={activityHref(activity)}
                  className="flex h-full flex-col rounded-2xl bg-white/10 px-4 py-3 transition-colors hover:bg-white/20"
                >
                  <span className="font-heading text-2xl font-semibold">
                    {occurrence.startTime ? formatTime(occurrence.startTime) : 'Hele dag'}
                  </span>
                  <span className="font-semibold">{activity.title}</span>
                  <span className="text-sm text-white/85">
                    {[admissionText(activity), activity.room].filter(Boolean).join(' · ')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-1 flex-col gap-3">
            {emptyText && <p className="text-lg">{emptyText}</p>}
            {upcoming.length > 0 && (
              <ul className="flex flex-wrap gap-3 text-sm">
                {upcoming.map(({ activity, occurrence }) => (
                  <li key={`${activity.id}-${occurrence.date}`}>
                    <Link href={activityHref(activity)} className="inline-flex rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20">
                      {formatDateLong(occurrence.date)}
                      {occurrence.startTime ? ` ${formatTime(occurrence.startTime)}` : ''} · {activity.title}
                      <span className="sr-only"> ({categoryLabel(activity.category)})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
