import React from 'react'

import type { Tenant, WalkInBlock as Props } from '@/payload-types'
import { SectionHeading } from '@/components/Activities'
import { WEEKDAYS } from '@/utilities/activities/constants'
import { amsterdamParts, formatTime, weekdayOf } from '@/utilities/activities/schedule'
import { cn } from '@/utilities/cn'
import { blockTenant } from './tenant'

const markColors = ['bg-[#F91C66] text-foreground', 'bg-foreground text-white', 'bg-[#009F8E] text-foreground']

export const WalkInComponent = async ({
  eyebrow,
  heading,
  text,
  items,
  showOpeningHours,
  showAddress,
  tenant: tenantProp,
}: Props & { tenant?: Tenant }) => {
  const tenant = await blockTenant(tenantProp)
  const today = String(weekdayOf(amsterdamParts(new Date()).date))
  const rows = tenant?.openingHours ?? []
  const address = tenant?.contactInfo?.address

  const days = WEEKDAYS.map((day) => {
    const dayRows = rows.filter((r) => r.day === day.value)
    const times = dayRows
      .map((r) => (r.opens && r.closes ? `${formatTime(r.opens)} – ${formatTime(r.closes)}` : r.note))
      .filter(Boolean)
      .join(', ')
    const note = dayRows.find((r) => r.opens && r.closes && r.note)?.note
    return { ...day, times: times || 'Gesloten', note, isToday: day.value === today }
  })

  const showHours = showOpeningHours !== false && rows.length > 0

  return (
    <section className="container" data-testid="walk-in">
      <div className="flex flex-col gap-10 rounded-[2.25rem] bg-white p-8 md:p-10 lg:flex-row">
        <div className="flex flex-1 flex-col gap-5">
          <SectionHeading eyebrow={eyebrow} heading={heading} />
          {text && <p className="text-lg text-foreground/85">{text}</p>}
          {items && items.length > 0 && (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {items.map((item, i) => (
                <li key={item.id ?? i} className="flex flex-col items-center gap-2 rounded-2xl bg-background p-4 text-center">
                  <span
                    className={cn('flex h-12 w-12 items-center justify-center rounded-xl text-xl', markColors[i % markColors.length])}
                    aria-hidden
                  >
                    {item.icon ? <i className={item.icon} /> : <span className="font-heading font-semibold">{item.title.charAt(0)}</span>}
                  </span>
                  <strong>{item.title}</strong>
                  {item.text && <span className="text-sm text-foreground/80">{item.text}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>

        {(showHours || (showAddress !== false && address)) && (
          <div className="flex flex-1 flex-col gap-4">
            {showHours && (
              <>
                <h3 className="text-2xl">Openingstijden</h3>
                <dl className="flex flex-col">
                  {days.map((day) => (
                    <div
                      key={day.value}
                      className={cn('flex justify-between gap-4 rounded-xl px-4 py-2.5', day.isToday && 'bg-[#D5F2E2] font-semibold')}
                    >
                      <dt>
                        {day.label}
                        {day.isToday && ' (vandaag)'}
                      </dt>
                      <dd className="text-right">
                        {day.times}
                        {day.note && <span className="block text-sm font-normal text-foreground/70">{day.note}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            {showAddress !== false && address && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-foreground/85">{address}</span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center rounded-lg bg-foreground px-5 font-semibold text-white hover:opacity-90"
                >
                  Plan je route
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
