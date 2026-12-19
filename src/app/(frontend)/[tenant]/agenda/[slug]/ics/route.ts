import { getActivityBySlug } from '@/utilities/activities/getActivity'
import { buildIcs } from '@/utilities/activities/ics'

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: Promise<{ tenant: string; slug: string }> }) {
  const { tenant: tenantDomain, slug } = await params
  const { tenant, activity } = await getActivityBySlug(tenantDomain, slug)

  const ics = tenant && activity ? buildIcs(activity, tenant) : null
  if (!ics) return new Response('Niet gevonden', { status: 404 })

  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${activity!.slug}.ics"`,
      'Cache-Control': 'no-store',
    },
  })
}
