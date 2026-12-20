import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import type { Activity } from '@/payload-types'
import { ActivityImage, AdmissionBadge, activityHref } from '@/components/Activities'
import {
  ACTIVITY_CATEGORIES,
  MONTHS,
  categoryBySlug,
  categoryLabel,
} from '@/utilities/activities/constants'
import { getPublishedActivities, occurrencesInRange } from '@/utilities/activities/queries'
import {
  addDays,
  agendaMonth,
  amsterdamParts,
  describeSchedule,
  endOfMonth,
  formatDateLong,
  formatTimeRange,
} from '@/utilities/activities/schedule'
import { cn } from '@/utilities/cn'
import { fetchTenantByDomain } from '@/utilities/fetchTenantByDomain'
import { FilterToggle } from './FilterToggle'
import PageClient from './page.client'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ tenant: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

const PERIODS = [
  { value: 'vandaag', label: 'Vandaag' },
  { value: 'week', label: 'Deze week' },
  { value: 'maand', label: 'Komende maand' },
  { value: 'jaar', label: 'Heel het jaar' },
] as const

const ADMISSION_FILTERS = [
  { value: 'gratis', label: 'Gratis & vrije inloop', icon: 'fa-solid fa-door-open' },
  { value: 'kaartjes', label: 'Met kaartjes', icon: 'fa-solid fa-ticket' },
] as const

type Filters = { periode: string; categorie?: string; toegang?: string }

const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const filterHref = (filters: Filters, change: Partial<Filters>) => {
  const next = { ...filters, ...change }
  const query = new URLSearchParams()
  if (next.periode && next.periode !== 'week') query.set('periode', next.periode)
  if (next.categorie) query.set('categorie', next.categorie)
  if (next.toegang) query.set('toegang', next.toegang)
  const qs = query.toString()
  return qs ? `/agenda?${qs}` : '/agenda'
}

const matchesAdmission = (activity: Activity, toegang?: string) => {
  if (toegang === 'gratis') return activity.admission === 'free' || activity.admission === 'walkIn'
  if (toegang === 'kaartjes') return activity.admission === 'tickets'
  return true
}

export default async function AgendaPage({ params, searchParams }: Args) {
  const { tenant: tenantDomain } = await params
  const query = await searchParams
  const tenant = await fetchTenantByDomain(tenantDomain)
  if (!tenant) return null

  const periode = PERIODS.some((p) => p.value === single(query.periode))
    ? single(query.periode)!
    : 'week'
  const category = categoryBySlug(single(query.categorie))
  const toegang = ADMISSION_FILTERS.some((a) => a.value === single(query.toegang))
    ? single(query.toegang)
    : undefined
  const filters: Filters = { periode, categorie: category?.slug, toegang }

  const now = amsterdamParts(new Date())
  const today = now.date
  const until =
    periode === 'vandaag'
      ? today
      : periode === 'week'
        ? addDays(today, 6)
        : periode === 'maand'
          ? addDays(today, 30)
          : endOfMonth(`${today.slice(0, 4)}-12-01`)

  const activities = (await getPublishedActivities(tenant.id)).filter(
    (a) => (!category || a.category === category.value) && matchesAdmission(a, toegang),
  )

  // In the longer views a weekly activity would fill the list, so it is shown once under
  // "Vaste activiteiten" instead of on every date.
  const collapseRecurring = periode === 'maand' || periode === 'jaar'
  const dated = occurrencesInRange(
    activities.filter((a) => !collapseRecurring || a.scheduleType !== 'recurring'),
    today,
    until,
  ).filter(({ occurrence }) => {
    if (occurrence.date !== today) return true
    const end = occurrence.endTime ?? occurrence.startTime
    return !end || end > now.time
  })

  const days = Array.from(new Set(dated.map((d) => d.occurrence.date))).map((date) => ({
    date,
    label:
      date === today ? 'Vandaag' : date === addDays(today, 1) ? 'Morgen' : formatDateLong(date),
    sub: date === today || date === addDays(today, 1) ? formatDateLong(date) : undefined,
    items: dated.filter((d) => d.occurrence.date === date),
  }))

  const year = Number(today.slice(0, 4))
  const monthOnly =
    periode === 'jaar'
      ? activities
          .filter((a) => a.scheduleType === 'month')
          .filter((a) => {
            const m = agendaMonth(a)
            return m && m.year === year && m.month >= Number(today.slice(5, 7))
          })
          .sort((a, b) => Number(a.month) - Number(b.month))
      : []

  const regular = activities.filter(
    (a) => a.scheduleType === 'ongoing' || (collapseRecurring && a.scheduleType === 'recurring'),
  )

  const nothing = !days.length && !monthOnly.length && !regular.length
  const resultCount =
    days.reduce((total, day) => total + day.items.length, 0) + monthOnly.length + regular.length
  const hasChoice = Boolean(category || toegang)

  return (
    <article className="pb-24 pt-8">
      <PageClient />
      <div className="container flex flex-col gap-5">
        <p className="flex items-center gap-2 font-semibold text-primary">
          <span aria-hidden>•</span>Agenda
        </p>
        <h1 className="text-5xl leading-none md:text-6xl">Wat is er te doen?</h1>
        <p className="max-w-2xl text-lg text-foreground/85">
          Alles wat er in {tenant.name} gebeurt. Kijk wat je leuk vindt, of loop gewoon binnen: de
          koffie staat klaar.
        </p>
      </div>

      <div className="container mt-8 grid gap-8 lg:grid-cols-[19rem_1fr] lg:items-start lg:gap-10">
        <aside className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:rounded-3xl">
          <nav
            aria-label="Filter de agenda"
            className="flex flex-col gap-4 rounded-3xl bg-white p-4 sm:p-5"
            data-testid="agenda-filters"
          >
            <FilterGroup label="Wanneer">
              <ul className="grid grid-cols-2 gap-1 rounded-2xl bg-foreground/[0.06] p-1 sm:grid-cols-4 lg:grid-cols-2">
                {PERIODS.map((p) => (
                  <li key={p.value}>
                    <a
                      href={filterHref(filters, { periode: p.value })}
                      aria-current={periode === p.value ? 'page' : undefined}
                      className={cn(
                        'flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl px-3 font-semibold transition-colors lg:px-2 lg:text-[0.95rem]',
                        periode === p.value
                          ? 'bg-foreground text-white shadow-sm'
                          : 'text-foreground/80 hover:bg-white hover:text-foreground',
                      )}
                    >
                      {p.label}
                    </a>
                  </li>
                ))}
              </ul>
            </FilterGroup>

            <FilterToggle activeCount={(category ? 1 : 0) + (toegang ? 1 : 0)}>
              <FilterGroup label="Wat">
                <ChipList>
                  {ACTIVITY_CATEGORIES.map((c) => (
                    <li key={c.value} className="shrink-0">
                      <FilterChip
                        href={filterHref(filters, {
                          categorie: category?.value === c.value ? undefined : c.slug,
                        })}
                        active={category?.value === c.value}
                        icon={c.icon}
                      >
                        {c.label}
                      </FilterChip>
                    </li>
                  ))}
                </ChipList>
              </FilterGroup>
              <FilterGroup label="Toegang">
                <ChipList>
                  {ADMISSION_FILTERS.map((a) => (
                    <li key={a.value} className="shrink-0">
                      <FilterChip
                        href={filterHref(filters, {
                          toegang: toegang === a.value ? undefined : a.value,
                        })}
                        active={toegang === a.value}
                        icon={a.icon}
                      >
                        {a.label}
                      </FilterChip>
                    </li>
                  ))}
                </ChipList>
              </FilterGroup>
            </FilterToggle>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-4">
              <p className="font-semibold" aria-live="polite">
                {resultCount === 1 ? '1 activiteit' : `${resultCount} activiteiten`}
                <span className="font-normal text-foreground/70"> {PERIOD_PHRASES[periode]}</span>
              </p>
              {hasChoice && (
                <a
                  href={filterHref(filters, { categorie: undefined, toegang: undefined })}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  <i className="fa-solid fa-xmark" aria-hidden />
                  Wis filters
                </a>
              )}
            </div>
          </nav>
        </aside>

        <div className="flex min-w-0 flex-col gap-10" data-testid="agenda-list">
          {days.map((day) => (
            <section
              key={day.date}
              className="flex flex-col gap-3"
              aria-labelledby={`dag-${day.date}`}
            >
              <h2
                id={`dag-${day.date}`}
                className="flex items-baseline gap-3 text-2xl font-semibold"
              >
                {day.label}
                {day.sub && (
                  <span className="font-sans text-base font-semibold text-foreground/70">
                    {day.sub}
                  </span>
                )}
              </h2>
              <ul className="overflow-hidden rounded-3xl bg-white">
                {day.items.map(({ activity, occurrence }) => (
                  <li
                    key={`${activity.id}-${occurrence.date}`}
                    className="border-t border-foreground/10 first:border-t-0"
                  >
                    <AgendaRow
                      activity={activity}
                      time={
                        occurrence.startTime
                          ? formatTimeRange(occurrence.startTime, occurrence.endTime)
                          : 'Hele dag'
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {monthOnly.length > 0 && (
            <section className="flex flex-col gap-3" aria-labelledby="later">
              <h2 id="later" className="text-2xl font-semibold">
                Later dit jaar{' '}
                <span className="font-sans text-base font-semibold text-foreground/70">
                  datum volgt
                </span>
              </h2>
              <ul className="overflow-hidden rounded-3xl bg-white">
                {monthOnly.map((activity) => (
                  <li key={activity.id} className="border-t border-foreground/10 first:border-t-0">
                    <AgendaRow activity={activity} time={MONTHS[Number(activity.month) - 1]} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {regular.length > 0 && (
            <section className="flex flex-col gap-3" aria-labelledby="vast">
              <h2 id="vast" className="text-2xl font-semibold">
                Vaste activiteiten
              </h2>
              <ul className="overflow-hidden rounded-3xl bg-white">
                {regular.map((activity) => (
                  <li key={activity.id} className="border-t border-foreground/10 first:border-t-0">
                    <AgendaRow activity={activity} time={describeSchedule(activity)} wideTime />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {nothing && (
            <p className="rounded-3xl bg-white p-6 text-lg">
              Geen activiteiten gevonden met deze keuze.{' '}
              <a href="/agenda" className="underline">
                Toon alles
              </a>{' '}
              of loop gewoon binnen voor een kop koffie.
            </p>
          )}
        </div>
      </div>
    </article>
  )
}

const PERIOD_PHRASES: Record<string, string> = {
  vandaag: 'vandaag',
  week: 'deze week',
  maand: 'de komende maand',
  jaar: 'dit jaar',
}

const FilterGroup: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex min-w-0 flex-col gap-2">
    <span className="text-sm font-semibold uppercase tracking-wide text-foreground/60">
      {label}
    </span>
    {children}
  </div>
)

const ChipList: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ul className="flex flex-wrap gap-2">{children}</ul>
)

const FilterChip: React.FC<{
  href: string
  active: boolean
  icon: string
  children: React.ReactNode
}> = ({ href, active, icon, children }) => (
  // A plain link: Next's client router keeps showing the cached list when only the query string
  // changes behind the host rewrite, so filters do a full page load.
  <a
    href={href}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border-2 px-4 font-semibold transition-colors',
      active
        ? 'border-primary bg-primary text-primary-foreground'
        : 'border-foreground/15 bg-white text-foreground hover:border-foreground/40',
    )}
  >
    <i className={cn(icon, active ? 'text-primary-foreground' : 'text-primary')} aria-hidden />
    {children}
    {active && <i className="fa-solid fa-xmark text-sm opacity-80" aria-hidden />}
  </a>
)

const AgendaRow: React.FC<{ activity: Activity; time: string; wideTime?: boolean }> = ({
  activity,
  time,
  wideTime,
}) => (
  <Link
    href={activityHref(activity)}
    className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-4 py-4 hover:bg-foreground/[0.03] sm:grid-cols-[auto_auto_1fr_auto] sm:px-5"
    data-testid="agenda-row"
  >
    <span
      className={cn(
        'font-heading font-semibold',
        wideTime ? 'text-lg sm:w-64' : 'text-lg sm:w-32 sm:text-xl',
      )}
    >
      {time}
    </span>
    <ActivityImage
      activity={activity}
      className="hidden h-14 w-18 rounded-xl sm:block"
      size="96px"
    />
    <span className="col-span-2 flex min-w-0 flex-col sm:col-span-1">
      <strong className="text-lg">{activity.title}</strong>
      <span className="text-sm text-foreground/75">
        {[categoryLabel(activity.category), activity.room, activity.organizer]
          .filter(Boolean)
          .join(' · ')}
      </span>
    </span>
    <AdmissionBadge
      activity={activity}
      className="col-span-2 justify-self-start sm:col-span-1 sm:justify-self-end"
    />
  </Link>
)

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { tenant: tenantDomain } = await params
  const tenant = await fetchTenantByDomain(tenantDomain)
  return {
    title: `Agenda | ${tenant?.name ?? 'Dorpshuis'}`,
    description: `Alle activiteiten in ${tenant?.name ?? 'het dorpshuis'}: wat er vandaag, deze week en dit jaar te doen is.`,
  }
}
