import { headers } from 'next/headers'

import type { Tenant } from '@/payload-types'
import { resolveTenant } from '@/utilities/fetchTenantByDomain'

/** The tenant RenderBlocks passed in, or the one for the current request host. */
export const blockTenant = async (tenant?: Tenant | null): Promise<Tenant | null> => {
  if (tenant) return tenant
  const host = (await headers()).get('host') || ''
  return resolveTenant(host)
}
