import type { Tenant } from '@/payload-types'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import { headers } from 'next/headers'

/** The tenant slug chosen with ?tenant= (kept in a cookie by the middleware), if the override is on. */
const overrideSlug = async (): Promise<string | null> => {
  if (process.env.TENANT_SLUG_OVERRIDE_ENABLED !== 'true') return null
  try {
    return (await headers()).get('x-tenant-slug')
  } catch {
    // headers() throws outside of a request context (build time)
    return null
  }
}

/**
 * Resolves a Tenant document from a host header value.
 *
 * Uses React `cache()` so multiple calls within the same server render
 * (e.g. layout + page component) share a single DB round-trip.
 *
 * When TENANT_SLUG_OVERRIDE_ENABLED=true and a tenant was chosen with ?tenant=
 * (the middleware passes it on as the x-tenant-slug header), that tenant wins
 * over the domain. This lets local testing show any tenant on localhost, even
 * though the demo tenant owns that host.
 *
 * `overrideAccess: true` is intentional — this is an internal infrastructure
 * lookup used for routing, not a user-facing query.
 */
export const fetchTenantByDomain = cache(async (domain: string): Promise<Tenant | null> => {
  const slug = await overrideSlug()
  if (slug) return fetchTenantBySlug(slug)

  const payload = await getPayload({ config: configPromise })
  const domainClean = domain.split(':')[0]

  const { docs } = await payload.find({
    collection: 'tenants',
    where: { domain: { equals: domainClean } },
    overrideAccess: true,
    depth: 1,
    limit: 1,
  })

  return docs[0] || null
})

/**
 * Resolves a Tenant document by its slug field.
 *
 * Used by resolveTenant() when the x-tenant-slug header is present.
 */
export const fetchTenantBySlug = cache(async (slug: string): Promise<Tenant | null> => {
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: 'tenants',
    where: { slug: { equals: slug } },
    overrideAccess: true,
    depth: 1,
    limit: 1,
  })

  return docs[0] || null
})

/**
 * Resolves the current tenant for a server component that reads the host
 * header directly (layout, sitemap, robots, content blocks). Same rules as
 * fetchTenantByDomain, including the ?tenant= override.
 */
export const resolveTenant = async (host: string): Promise<Tenant | null> => fetchTenantByDomain(host)
