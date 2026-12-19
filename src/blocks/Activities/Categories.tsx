import Link from 'next/link'
import React from 'react'

import type { ActivityCategoriesBlock as Props, Tenant } from '@/payload-types'
import { SectionHeading } from '@/components/Activities'
import { ACTIVITY_CATEGORIES } from '@/utilities/activities/constants'
import { getPublishedActivities } from '@/utilities/activities/queries'
import { cn } from '@/utilities/cn'
import { blockTenant } from './tenant'

const markColors: Record<string, string> = {
  sport: 'bg-[#F91C66] text-foreground',
  meet: 'bg-[#009F8E] text-foreground',
  culture: 'bg-primary text-primary-foreground',
  learn: 'bg-foreground text-white',
}

export const ActivityCategoriesComponent = async ({ eyebrow, heading, tenant: tenantProp }: Props & { tenant?: Tenant }) => {
  const tenant = await blockTenant(tenantProp)
  if (!tenant) return null

  // Regular activities: the ones that come back every week or run all year
  const regular = (await getPublishedActivities(tenant.id)).filter(
    (a) => a.scheduleType === 'recurring' || a.scheduleType === 'ongoing',
  )

  const categories = ACTIVITY_CATEGORIES.map((category) => {
    const titles = Array.from(new Set(regular.filter((a) => a.category === category.value).map((a) => a.title)))
    return { ...category, titles }
  }).filter((c) => c.titles.length > 0)

  if (!categories.length) return null

  return (
    <section className="container flex flex-col gap-8" data-testid="activity-categories">
      <SectionHeading eyebrow={eyebrow} heading={heading} />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.value}
            href={`/agenda?categorie=${category.slug}`}
            className="group flex flex-col gap-3 rounded-3xl bg-white p-6 text-foreground hover:shadow-lg"
          >
            <span className={cn('flex h-13 w-13 items-center justify-center rounded-2xl text-2xl', markColors[category.value])} aria-hidden>
              <i className={category.icon} />
            </span>
            <h3 className="text-2xl group-hover:underline">{category.label}</h3>
            <p className="text-foreground/80">{category.titles.slice(0, 6).join(', ')}</p>
            <span className="mt-auto text-sm font-semibold text-primary">
              {category.titles.length} {category.titles.length === 1 ? 'activiteit' : 'activiteiten'} →
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
