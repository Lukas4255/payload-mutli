import Link from 'next/link'
import React from 'react'

import type { Activity, Media as MediaType } from '@/payload-types'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/cn'
import { ACTIVITY_CATEGORIES, admissionLabel, categoryLabel } from '@/utilities/activities/constants'
import { dateBadge, describeSchedule, formatTimeRange, type Occurrence } from '@/utilities/activities/schedule'

export const activityHref = (activity: Pick<Activity, 'slug'>) => `/agenda/${activity.slug}`

const priceFormatter = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' })

export const formatPrice = (price?: number | null) =>
  typeof price === 'number' ? priceFormatter.format(price).replace(/\u00a0/g, ' ') : ''

/** Short "how do I get in" text: "Gratis", "Kaartjes € 7,50", "Via vereniging"… */
export const admissionText = (activity: Pick<Activity, 'admission' | 'price'>) => {
  const label = admissionLabel(activity.admission)
  if ((activity.admission === 'tickets' || activity.admission === 'register') && activity.price) {
    return `${label} ${formatPrice(activity.price)}`
  }
  return label
}

export const AdmissionBadge: React.FC<{ activity: Pick<Activity, 'admission' | 'price'>; className?: string }> = ({
  activity,
  className,
}) => {
  const free = activity.admission === 'free' || activity.admission === 'walkIn'
  const tickets = activity.admission === 'tickets'
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold',
        free && 'bg-[#D5F2E2] text-[#0F5C35]',
        tickets && 'bg-foreground text-background',
        !free && !tickets && 'bg-foreground/10 text-foreground',
        className,
      )}
    >
      {admissionText(activity)}
    </span>
  )
}

const tints: Record<string, string> = {
  sport: 'bg-[#FEE2EB]',
  meet: 'bg-[#D6F0EC]',
  culture: 'bg-[#EDE3F1]',
  learn: 'bg-[#E4E4F2]',
}

/** The activity's photo, or a soft tile with its category icon when there is none. */
export const ActivityImage: React.FC<{ activity: Activity; className?: string; size?: string }> = ({
  activity,
  className,
  size = '400px',
}) => {
  const image = activity.image && typeof activity.image === 'object' ? (activity.image as MediaType) : null
  const icon = ACTIVITY_CATEGORIES.find((c) => c.value === activity.category)?.icon
  return (
    <div className={cn('relative overflow-hidden', !image && tints[activity.category ?? ''], className)}>
      {image ? (
        <Media fill resource={image} imgClassName="object-cover" size={size} />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-4xl text-foreground/30" aria-hidden>
          {icon && <i className={icon} />}
        </span>
      )}
    </div>
  )
}

export const DateBadge: React.FC<{ date: string; className?: string }> = ({ date, className }) => {
  const badge = dateBadge(date)
  return (
    <span className={cn('flex flex-col items-center rounded-xl bg-white px-3 py-1.5 leading-none text-foreground', className)}>
      <span className="text-xs font-semibold uppercase text-foreground/70">{badge.weekday}</span>
      <span className="font-heading text-2xl font-semibold">{badge.day}</span>
      <span className="text-xs font-semibold text-foreground/70">{badge.month}</span>
    </span>
  )
}

/** Card for one occurrence (or, without an occurrence, for the activity in general). */
export const ActivityCard: React.FC<{ activity: Activity; occurrence?: Occurrence; className?: string }> = ({
  activity,
  occurrence,
  className,
}) => {
  const when = occurrence
    ? [formatTimeRange(occurrence.startTime, occurrence.endTime), activity.room].filter(Boolean).join(' · ')
    : describeSchedule(activity)

  return (
    <Link
      href={activityHref(activity)}
      className={cn(
        'group flex flex-col overflow-hidden rounded-3xl bg-white text-foreground transition-shadow hover:shadow-lg',
        className,
      )}
      data-testid="activity-card"
    >
      <div className="relative">
        <ActivityImage activity={activity} className="h-44" />
        {occurrence && <DateBadge date={occurrence.date} className="absolute left-3 top-3" />}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-sm font-semibold text-foreground/70">{categoryLabel(activity.category)}</span>
        <h3 className="font-heading text-xl font-semibold leading-tight group-hover:underline">{activity.title}</h3>
        {when && <span className="text-sm text-foreground/80">{when}</span>}
        <div className="mt-auto pt-2">
          <AdmissionBadge activity={activity} />
        </div>
      </div>
    </Link>
  )
}

export const SectionHeading: React.FC<{
  eyebrow?: string | null
  heading?: string | null
  className?: string
  invert?: boolean
}> = ({ eyebrow, heading, className, invert }) => {
  if (!eyebrow && !heading) return null
  return (
    <div className={className}>
      {eyebrow && (
        <p className={cn('mb-2 flex items-center gap-2 font-semibold', invert ? 'text-[#009F8E]' : 'text-primary')}>
          <span aria-hidden>•</span>
          {eyebrow}
        </p>
      )}
      {heading && (
        <h2 className={cn('text-4xl font-semibold leading-tight md:text-5xl', invert ? 'text-white' : 'text-foreground')}>
          {heading}
        </h2>
      )}
    </div>
  )
}
