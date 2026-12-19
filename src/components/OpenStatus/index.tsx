'use client'

import React, { useEffect, useState } from 'react'

import type { Tenant } from '@/payload-types'
import { describeOpenStatus, getOpenStatus, type OpenStatus as Status } from '@/utilities/activities/schedule'

type Props = {
  openingHours?: Tenant['openingHours']
  suffix?: string | null
  className?: string
}

/**
 * "Nu open tot 22.00 · de koffie staat klaar". Worked out in the browser after mount, so a
 * cached server render never shows yesterday's status, and refreshed every minute.
 */
export const OpenStatus: React.FC<Props> = ({ openingHours, suffix, className }) => {
  const [status, setStatus] = useState<Status | null>(null)

  useEffect(() => {
    const update = () => setStatus(getOpenStatus(openingHours))
    update()
    const timer = window.setInterval(update, 60_000)
    return () => window.clearInterval(timer)
  }, [openingHours])

  if (!status) return null
  const text = describeOpenStatus(status)
  if (!text) return null
  const open = status.state === 'open'

  return (
    <p className={className ?? 'flex items-center gap-3 text-base'} data-testid="open-status">
      <span
        aria-hidden
        className={`inline-block h-3 w-3 shrink-0 rounded-full ${open ? 'bg-[#1FA463] shadow-[0_0_0_5px_#D5F2E2]' : 'bg-foreground/30'}`}
      />
      <span>
        <strong className="font-semibold">{text}</strong>
        {open && suffix ? <span className="text-foreground/75"> · {suffix}</span> : null}
      </span>
    </p>
  )
}
