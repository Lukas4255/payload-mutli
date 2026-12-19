import clsx from 'clsx'
import React from 'react'
import { Tenant, Media } from '@/payload-types'
interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
  tenant?: Tenant
}

export const Logo = (props: Props) => {
  const { loading: loadingFromProps, priority: priorityFromProps, className, tenant } = props

  const loading = loadingFromProps || 'lazy'
  const priority = priorityFromProps || 'low'

  const defaultLogo =
    'https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-logo-light.svg'
  const logo = (tenant?.logo as Media as { url?: string | null })?.url ?? defaultLogo

  return (
    /* eslint-disable @next/next/no-img-element */
    <img
      alt={tenant?.name ? `Logo ${tenant.name}` : 'Logo'}
      loading={loading}
      fetchPriority={priority}
      decoding="async"
      className={clsx('max-h-[4rem] w-full h-[82px] object-contain', className)}
      src={logo}
    />
  )
}