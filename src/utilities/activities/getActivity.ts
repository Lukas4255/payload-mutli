import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import { fetchTenantByDomain } from '@/utilities/fetchTenantByDomain'

/** One activity of the tenant served on `tenantDomain`; drafts only in preview mode. */
export const getActivityBySlug = cache(async (tenantDomain: string, slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const tenant = await fetchTenantByDomain(tenantDomain)
  if (!tenant) return { tenant: null, activity: null }

  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'activities',
    draft,
    depth: 1,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: {
      and: [
        { slug: { equals: decodeURIComponent(slug) } },
        { 'tenant.id': { equals: tenant.id } },
        ...(draft ? [] : [{ _status: { equals: 'published' } } as const]),
      ],
    },
  })
  return { tenant, activity: docs[0] ?? null }
})
