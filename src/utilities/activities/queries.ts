import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Activity } from '@/payload-types'

import { occurrencesBetween, sortOccurrences, type Occurrence } from './schedule'

export type ActivityOccurrence = { activity: Activity; occurrence: Occurrence }

/**
 * All published activities of a tenant. Cached per request, so the homepage blocks that
 * each need activities share one query. Activities are public once published, so the
 * lookup does not depend on who is viewing.
 */
export const getPublishedActivities = cache(async (tenantId: number): Promise<Activity[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'activities',
    depth: 1,
    limit: 500,
    pagination: false,
    overrideAccess: true,
    where: {
      and: [{ _status: { equals: 'published' } }, { 'tenant.id': { equals: tenantId } }],
    },
    sort: 'title',
  })
  return docs
})

/** Every dated occurrence of the given activities between two dates, in time order. */
export const occurrencesInRange = (activities: Activity[], from: string, to: string): ActivityOccurrence[] =>
  sortOccurrences(
    activities.flatMap((activity) =>
      occurrencesBetween(activity, from, to).map((occurrence) => ({ activity, occurrence })),
    ),
  )
