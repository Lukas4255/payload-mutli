'use client'

import React, { useId, useState } from 'react'

import { cn } from '@/utilities/cn'

// Below the lg breakpoint the category and admission filters fold behind a button, so the
// activities start right under the period choice. From lg up they are always shown in the sidebar.
export const FilterToggle: React.FC<{ activeCount: number; children: React.ReactNode }> = ({
  activeCount,
  children,
}) => {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border-2 border-foreground/15 px-4 font-semibold hover:border-foreground/40 lg:hidden"
      >
        <span className="flex items-center gap-2">
          <i className="fa-solid fa-sliders text-primary" aria-hidden />
          Wat &amp; toegang
          {activeCount > 0 && (
            <span className="grid size-6 place-items-center rounded-full bg-primary text-sm text-primary-foreground">
              {activeCount}
            </span>
          )}
        </span>
        <i
          className={cn('fa-solid fa-chevron-down transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      <div id={id} className={cn('flex-col gap-4', open ? 'flex' : 'hidden', 'lg:flex')}>
        {children}
      </div>
    </>
  )
}
