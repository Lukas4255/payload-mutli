import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { Tenant, VenueNetworkBlock as Props } from '@/payload-types'
import { getPublishedActivities, occurrencesInRange } from '@/utilities/activities/queries'
import { addDays, amsterdamParts, dateBadge, formatTime } from '@/utilities/activities/schedule'
import { blockTenant } from './tenant'

export const VenueNetworkComponent = async ({ heading, tenant: tenantProp }: Props & { tenant?: Tenant }) => {
  const tenant = await blockTenant(tenantProp)
  const payload = await getPayload({ config: configPromise })

  const { docs: venues } = await payload.find({
    collection: 'tenants',
    overrideAccess: true,
    depth: 0,
    limit: 20,
    sort: 'name',
    where: {
      and: [{ showInVenueNetwork: { equals: true } }, ...(tenant ? [{ id: { not_equals: tenant.id } }] : [])],
    },
  })
  if (!venues.length) return null

  const today = amsterdamParts(new Date()).date
  const cards = await Promise.all(
    venues.map(async (venue) => {
      const [next] = occurrencesInRange(await getPublishedActivities(venue.id), today, addDays(today, 60))
      return { venue, next }
    }),
  )

  return (
    <section className="container flex flex-col gap-6" data-testid="venue-network">
      {heading && <h2 className="text-3xl font-semibold md:text-4xl">{heading}</h2>}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ venue, next }) => {
          const badge = next ? dateBadge(next.occurrence.date) : null
          return (
            <li key={venue.id}>
              <a
                href={venue.domain ? `https://${venue.domain}/agenda` : '#'}
                className="flex h-full flex-col gap-1.5 rounded-2xl border-t-[6px] bg-white p-5 text-foreground hover:shadow-lg"
                style={{ borderTopColor: venue.primaryColor || undefined }}
              >
                <strong className="font-heading text-xl font-semibold">{venue.name}</strong>
                {next && badge ? (
                  <>
                    <span className="text-sm text-foreground/70">Eerstvolgende</span>
                    <span className="font-semibold">
                      {badge.weekday} {badge.day} {badge.month}
                      {next.occurrence.startTime ? ` · ${formatTime(next.occurrence.startTime)}` : ''} · {next.activity.title}
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-foreground/70">Bekijk de agenda</span>
                )}
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
