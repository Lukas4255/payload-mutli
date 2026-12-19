/**
 * Copies the rows of the old hand-filled "Agenda" blocks into the Activities collection, so
 * editors don't have to retype them. Every activity is created as a DRAFT: the old rows only
 * hold free text like "Wekelijks", so an editor checks category, day and time before publishing.
 *
 * Dry run (prints what it would do):  corepack pnpm activities:import-agenda
 * Write the drafts:                   corepack pnpm activities:import-agenda apply
 *
 * Options are plain words, not --flags: `payload run` only passes positional arguments on.
 *
 * Rows whose title already exists as an activity of the same tenant are skipped, so the
 * script can run more than once. The Agenda blocks themselves are left untouched.
 * It runs with NODE_ENV=production so Payload never pushes a dev schema to the database.
 */
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { ActivityCategory } from '@/utilities/activities/constants'

const apply = process.argv.slice(2).includes('apply')

const categoryRules: [RegExp, ActivityCategory][] = [
  [/judo|turn|volley|badminton|basket|handbal|voetbal|dans|biljart|bewe|gym|box|sport|wandel|yoga/i, 'sport'],
  [/koor|fanfare|muziek|zang|zing|toneel|brei|creat|schilder|bloem|muiterij/i, 'culture'],
  [/ehbo|cursus|les\b|leren|typ|computer|digitaal|spreekuur/i, 'learn'],
]

const guessCategory = (title: string): ActivityCategory =>
  categoryRules.find(([pattern]) => pattern.test(title))?.[1] ?? 'meet'

const tenantId = (value: unknown) =>
  typeof value === 'number' ? value : (value as { id?: number } | null)?.id

async function run() {
  const payload = await getPayload({ config: configPromise })

  const { docs: pages } = await payload.find({
    collection: 'pages',
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: true,
    where: { _status: { equals: 'published' } },
  })

  let created = 0
  let skipped = 0

  for (const page of pages) {
    const tenant = tenantId(page.tenant)
    if (!tenant) continue

    for (const block of page.layout ?? []) {
      if (block.blockType !== 'agendaBlock') continue

      for (const event of block.events ?? []) {
        const { totalDocs } = await payload.count({
          collection: 'activities',
          overrideAccess: true,
          where: { and: [{ title: { equals: event.title } }, { 'tenant.id': { equals: tenant } }] },
        })
        if (totalDocs > 0) {
          skipped++
          continue
        }

        const category = guessCategory(event.title)
        console.log(
          `${apply ? 'Creating' : 'Would create'} draft "${event.title}" (${category}, "${event.date}") for tenant ${tenant}`,
        )

        if (apply) {
          await payload.create({
            collection: 'activities',
            overrideAccess: true,
            draft: true,
            data: {
              _status: 'draft',
              tenant,
              title: event.title,
              category,
              scheduleType: 'ongoing',
              scheduleNote: event.date,
              admission: event.url ? 'club' : 'walkIn',
              externalUrl: event.url || undefined,
            },
          })
        }
        created++
      }
    }
  }

  console.log(
    `${apply ? 'Created' : 'Would create'} ${created} draft activities, skipped ${skipped} that already exist.${apply ? '' : ' Run with apply to write them.'}`,
  )
}

// `payload run` exits once this module has loaded, so the work is awaited at the top level.
await run()
