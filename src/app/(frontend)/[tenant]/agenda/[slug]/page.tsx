import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import type { Activity, Media as MediaType, Tenant } from '@/payload-types'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { ActivityCard, ActivityImage, formatPrice } from '@/components/Activities'
import { categoryLabel, labelText } from '@/utilities/activities/constants'
import { getActivityBySlug } from '@/utilities/activities/getActivity'
import { getPublishedActivities, occurrencesInRange } from '@/utilities/activities/queries'
import {
  addDays,
  amsterdamParts,
  describeSchedule,
  formatDateLong,
  formatTimeRange,
  nextOccurrences,
  type Occurrence,
} from '@/utilities/activities/schedule'
import { getServerSideURL } from '@/utilities/getURL'
import PageClient from './page.client'

export const dynamic = 'force-dynamic'

type Args = { params: Promise<{ tenant: string; slug: string }> }

export default async function ActivityPage({ params }: Args) {
  const { tenant: tenantDomain, slug } = await params
  const { tenant, activity } = await getActivityBySlug(tenantDomain, slug)
  const url = `/agenda/${slug}`

  if (!tenant || !activity) return <PayloadRedirects url={url} />

  const today = amsterdamParts(new Date()).date
  const upcoming = nextOccurrences(activity, today, 6)
  const next = upcoming[0]

  const when = next
    ? activity.scheduleType === 'recurring'
      ? describeSchedule(activity)
      : formatDateLong(next.date, true)
    : describeSchedule(activity)
  const time = next ? formatTimeRange(next.startTime, next.endTime) : ''
  const where = [activity.room, tenant.name].filter(Boolean).join(', ')

  const others = occurrencesInRange(
    (await getPublishedActivities(tenant.id)).filter((a) => a.id !== activity.id),
    today,
    addDays(today, 30),
  )
    .filter((item, i, all) => all.findIndex((o) => o.activity.id === item.activity.id) === i)
    .slice(0, 3)

  const shareUrl = `https://${tenant.domain}${url}`
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${activity.title} in ${tenant.name}: ${shareUrl}`)}`

  return (
    <article className="pb-24 pt-4" data-testid="activity-page">
      <PageClient />
      <PayloadRedirects disableNotFound url={url} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd(activity, tenant, next, shareUrl)) }}
      />

      <div className="container mb-6">
        <Link href="/agenda" className="font-semibold underline-offset-4 hover:underline">
          ← Terug naar de agenda
        </Link>
      </div>

      <div className="container flex flex-col gap-10 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-[2] flex-col gap-6">
          <ActivityImage activity={activity} className="aspect-[2/1] w-full rounded-[2.25rem]" size="900px" />

          <ul className="flex flex-wrap gap-2">
            {[categoryLabel(activity.category), ...(activity.labels ?? []).map(labelText), activity.organizer]
              .filter(Boolean)
              .map((chip) => (
                <li key={chip} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold">
                  {chip}
                </li>
              ))}
          </ul>

          <h1 className="text-5xl leading-none md:text-6xl">{activity.title}</h1>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Fact label="Wanneer" value={when} />
            {time && <Fact label="Hoe laat" value={time} />}
            <Fact label="Waar" value={where} />
          </dl>

          {activity.summary && <p className="max-w-3xl text-xl text-foreground/85">{activity.summary}</p>}
          {activity.description && (
            <RichText className="max-w-3xl" content={activity.description} enableGutter={false} />
          )}

          <div className="flex flex-wrap gap-3">
            {next && (
              <a
                href={`${url}/ics`}
                className="inline-flex h-12 items-center rounded-lg border-2 border-foreground bg-white px-4 font-semibold"
              >
                Zet in mijn agenda
              </a>
            )}
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center rounded-lg border-2 border-foreground bg-white px-4 font-semibold"
            >
              Deel via WhatsApp
            </a>
          </div>
        </div>

        <aside className="flex flex-1 flex-col gap-4 lg:sticky lg:top-8">
          <AdmissionPanel activity={activity} hasDate={Boolean(next)} />
          {activity.scheduleType === 'recurring' && upcoming.length > 1 && (
            <div className="rounded-3xl bg-white p-6">
              <h2 className="mb-3 font-sans text-lg font-semibold">Volgende keren</h2>
              <ul className="flex flex-col gap-1.5">
                {upcoming.map((o) => (
                  <li key={o.date} className="flex justify-between gap-3">
                    <span>{formatDateLong(o.date)}</span>
                    <span className="text-foreground/75">{formatTimeRange(o.startTime, o.endTime)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {others.length > 0 && (
        <section className="container mt-20 flex flex-col gap-5">
          <h2 className="text-3xl font-semibold">Ook binnenkort</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map(({ activity: other, occurrence }) => (
              <ActivityCard key={other.id} activity={other} occurrence={occurrence} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}

const Fact: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-2xl bg-white px-4 py-3">
    <dt className="text-sm font-semibold text-foreground/70">{label}</dt>
    <dd className="font-semibold first-letter:uppercase">{value}</dd>
  </div>
)

const buttonClass =
  'inline-flex min-h-13 items-center justify-center rounded-xl bg-[#F91C66] px-5 text-lg font-bold text-white hover:opacity-90'

const AdmissionPanel: React.FC<{ activity: Activity; hasDate: boolean }> = ({ activity, hasDate }) => {
  const price = formatPrice(activity.price)

  if (activity.admission === 'tickets') {
    return (
      <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-[0_16px_40px_rgba(7,7,61,0.08)]" data-testid="admission-panel">
        <h2 className="text-2xl">Kaartjes</h2>
        {price && <p className="text-lg">Vanaf <strong>{price}</strong></p>}
        {activity.ticketUrl && hasDate ? (
          <a href={activity.ticketUrl} target="_blank" rel="noopener noreferrer" className={buttonClass} data-testid="ticket-link">
            Kaartjes kopen
          </a>
        ) : (
          <p className="text-foreground/75">De kaartverkoop start binnenkort.</p>
        )}
        <p className="text-sm text-foreground/70">
          Je koopt je kaartjes veilig via Weeztix. Geen kaartje? Loop gerust binnen voor een kop koffie.
        </p>
      </div>
    )
  }

  const texts: Record<string, { title: string; text: string; cta?: string }> = {
    walkIn: { title: 'Vrije inloop', text: 'Je hoeft je niet aan te melden. Loop gewoon binnen.', cta: 'Meer informatie' },
    free: { title: 'Gratis', text: 'Deelname is gratis.', cta: 'Meer informatie' },
    register: { title: 'Aanmelden', text: 'Meld je vooraf aan, dan houden we een plekje voor je vrij.', cta: 'Aanmelden' },
    club: {
      title: activity.organizer ? `Via ${activity.organizer}` : 'Via de vereniging',
      text: 'Deze activiteit wordt georganiseerd door een vereniging. Kijk op hun website voor lidmaatschap of een proefles.',
      cta: 'Naar de website',
    },
  }
  const content = texts[activity.admission ?? 'walkIn'] ?? texts.walkIn

  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-white p-6" data-testid="admission-panel">
      <h2 className="text-2xl">{content.title}</h2>
      <p>
        {content.text}
        {price && activity.admission === 'register' ? ` Kosten: ${price}.` : ''}
      </p>
      {activity.externalUrl && content.cta && (
        <a href={activity.externalUrl} target="_blank" rel="noopener noreferrer" className={buttonClass}>
          {content.cta}
        </a>
      )}
    </div>
  )
}

const offset = (date: string) => {
  // Amsterdam is UTC+2 in summer time and UTC+1 otherwise; find which applies at noon that day.
  const noon = new Date(`${date}T12:00:00Z`)
  return amsterdamParts(noon).time.startsWith('14') ? '+02:00' : '+01:00'
}

const eventJsonLd = (activity: Activity, tenant: Tenant, next: Occurrence | undefined, url: string) => {
  const image = activity.image && typeof activity.image === 'object' ? (activity.image as MediaType).url : undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: activity.title,
    description: activity.summary ?? undefined,
    url,
    image: image ? `${getServerSideURL()}${image}` : undefined,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    startDate: next ? `${next.date}T${next.startTime ?? '00:00'}:00${offset(next.date)}` : undefined,
    endDate: next?.endTime ? `${next.date}T${next.endTime}:00${offset(next.date)}` : undefined,
    location: {
      '@type': 'Place',
      name: tenant.name,
      address: tenant.contactInfo?.address ?? undefined,
    },
    organizer: { '@type': 'Organization', name: activity.organizer || tenant.name },
    offers:
      activity.admission === 'tickets' && activity.ticketUrl
        ? { '@type': 'Offer', url: activity.ticketUrl, price: activity.price ?? undefined, priceCurrency: 'EUR' }
        : activity.admission === 'free' || activity.admission === 'walkIn'
          ? { '@type': 'Offer', price: 0, priceCurrency: 'EUR' }
          : undefined,
  }
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { tenant: tenantDomain, slug } = await params
  const { tenant, activity } = await getActivityBySlug(tenantDomain, slug)
  return {
    title: activity ? `${activity.title} | ${tenant?.name ?? 'Agenda'}` : 'Activiteit',
    description: activity?.summary ?? undefined,
  }
}
