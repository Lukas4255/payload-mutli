import Link from 'next/link'
import React from 'react'

import type { Activity, Tenant, YearAgendaBlock as Props } from '@/payload-types'
import { activityHref, SectionHeading } from '@/components/Activities'
import { MONTHS } from '@/utilities/activities/constants'
import { getPublishedActivities } from '@/utilities/activities/queries'
import { agendaMonth, amsterdamParts } from '@/utilities/activities/schedule'
import { blockTenant } from './tenant'

export const YearAgendaComponent = async ({
  eyebrow,
  heading,
  text,
  year: yearProp,
  source,
  tenant: tenantProp,
}: Props & { tenant?: Tenant }) => {
  const tenant = await blockTenant(tenantProp)
  if (!tenant) return null

  const activities = (await getPublishedActivities(tenant.id)).filter((a) => source === 'all' || a.featured)

  const today = amsterdamParts(new Date()).date
  const currentYear = Number(today.slice(0, 4))
  const currentMonth = Number(today.slice(5, 7))
  // Without a set year: this year while it still has something coming, otherwise next year
  // (in December the planning for the new year is what people want to see).
  const year =
    yearProp ??
    (activities.some((a) => {
      const m = agendaMonth(a)
      return m?.year === currentYear && m.month >= currentMonth
    })
      ? currentYear
      : currentYear + 1)

  const months = MONTHS.map((name, i) => {
    const items = activities
      .filter((a) => {
        const m = agendaMonth(a)
        return m?.year === year && m.month === i + 1
      })
      .sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? ''))
    return { name, short: name.slice(0, 3), items }
  }).filter((m) => m.items.length > 0)

  if (!months.length) return null

  return (
    <section className="container" data-testid="year-agenda">
      <div className="flex flex-col gap-10 rounded-[2.25rem] bg-primary/10 p-8 md:p-10 lg:flex-row">
        <div className="flex flex-col gap-4 lg:w-1/3">
          <SectionHeading eyebrow={eyebrow} heading={heading || `Het jaar ${year}`} />
          {text && <p className="text-foreground/85">{text}</p>}
          <Link
            href="/agenda?periode=jaar"
            className="inline-flex h-12 items-center self-start rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:opacity-90"
          >
            Alle activiteiten
          </Link>
        </div>
        <ul className="grid flex-1 grid-cols-1 gap-2.5 md:grid-cols-2">
          {months.map((month) => (
            <li key={month.name} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
              <span className="w-12 shrink-0 rounded-md bg-primary py-0.5 text-center text-sm font-semibold text-primary-foreground">
                {month.short}
              </span>
              <span className="flex-1 font-semibold">
                {month.items.map((activity: Activity, i) => (
                  <React.Fragment key={activity.id}>
                    {i > 0 && ' & '}
                    <Link href={activityHref(activity)} className="hover:underline">
                      {activity.title}
                    </Link>
                  </React.Fragment>
                ))}
              </span>
              {month.items.some((a) => a.admission === 'tickets') && (
                <span className="text-xs font-semibold text-foreground/70">Kaartjes</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
