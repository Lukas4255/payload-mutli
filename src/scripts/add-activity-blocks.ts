/**
 * Puts the new activity blocks on each tenant's homepage as a DRAFT, so an editor can look at
 * it in the admin (preview), fill in opening hours and activities, and publish when ready.
 * The published homepage does not change.
 *
 * Dry run (prints what it would do):  corepack pnpm activities:add-blocks
 * Save the drafts:                    corepack pnpm activities:add-blocks apply
 * Leave tenants out:                  corepack pnpm activities:add-blocks apply skip=sporthalparkzicht
 *
 * Options are plain words, not --flags: `payload run` only passes positional arguments on.
 *
 * The blocks go first in the layout, before the page's existing blocks, with "Ook te beleven in
 * de andere dorpshuizen" at the end. Homepages that already have activity blocks are skipped,
 * so the script can run more than once. It runs with NODE_ENV=production so Payload never pushes
 * a dev schema to the database.
 */
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'

type LayoutBlock = NonNullable<Page['layout']>[number]

const args = process.argv.slice(2)
const apply = args.includes('apply')
const skip = new Set(
  args
    .filter((arg) => arg.startsWith('skip='))
    .flatMap((arg) => arg.slice('skip='.length).split(','))
    .map((slug) => slug.trim())
    .filter(Boolean),
)

const ACTIVITY_BLOCK_TYPES = new Set([
  'activitiesToday',
  'activitiesUpcoming',
  'walkIn',
  'activityCategories',
  'yearAgenda',
  'infoBand',
  'venueNetwork',
])

const leadingBlocks = (): LayoutBlock[] => [
  {
    blockType: 'activitiesToday',
    heading: 'In het dorpshuis',
    emptyText: 'Vandaag geen activiteiten, maar je bent welkom voor een kop koffie.',
  },
  {
    blockType: 'activitiesUpcoming',
    eyebrow: 'Deze week',
    heading: 'Volop te beleven',
    period: 'twoWeeks',
    limit: 8,
    onePerActivity: true,
  },
  {
    blockType: 'walkIn',
    eyebrow: 'Gewoon binnenlopen',
    heading: 'Geen plannen? Ook welkom.',
    text: 'Je hoeft nergens voor te komen. Schuif aan voor een kop koffie, lees de krant of doe een potje kaarten. Er zit altijd wel iemand.',
    items: [
      { icon: 'fa-solid fa-mug-hot', title: 'Koffie & thee', text: 'Altijd welkom tijdens openingstijden' },
      { icon: 'fa-solid fa-newspaper', title: 'Krant & tijdschriften', text: 'Lees rustig even bij' },
      { icon: 'fa-solid fa-dice', title: 'Spellenkast', text: 'Pak een bordspel of kaartspel' },
    ],
    showOpeningHours: true,
    showAddress: true,
  },
  {
    blockType: 'activityCategories',
    eyebrow: 'Het hele jaar door',
    heading: 'Elke week iets te doen',
  },
  {
    blockType: 'yearAgenda',
    eyebrow: 'Op de agenda',
    text: 'Elke maand iets bijzonders. Zet ze alvast in je agenda.',
    source: 'featured',
  },
] as LayoutBlock[]

const trailingBlocks = (): LayoutBlock[] =>
  [{ blockType: 'venueNetwork', heading: 'Ook te beleven in de andere dorpshuizen' }] as LayoutBlock[]

const tenantName = (tenant: Page['tenant']) =>
  tenant && typeof tenant === 'object' ? `${tenant.name} (${tenant.slug})` : `tenant ${tenant}`

async function run() {
  const payload = await getPayload({ config: configPromise })

  const { docs: homes } = await payload.find({
    collection: 'pages',
    depth: 1,
    limit: 1000,
    pagination: false,
    overrideAccess: true,
    where: { slug: { equals: 'home' } },
  })

  let changed = 0

  for (const home of homes) {
    const slug = home.tenant && typeof home.tenant === 'object' ? home.tenant.slug : undefined
    if (slug && skip.has(slug)) {
      console.log(`Skip ${tenantName(home.tenant)}: left out with skip=.`)
      continue
    }

    // Build on the newest version, which may be an unpublished draft an editor is working on.
    const latest = await payload.findByID({
      collection: 'pages',
      id: home.id,
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    const layout = latest.layout ?? []

    if (layout.some((block) => ACTIVITY_BLOCK_TYPES.has(block.blockType))) {
      console.log(`Skip ${tenantName(home.tenant)}: homepage already has activity blocks.`)
      continue
    }

    // Existing blocks keep their ids, as they do when an editor saves the page in the admin.
    const existing = layout

    console.log(
      `${apply ? 'Saving' : 'Would save'} draft for ${tenantName(home.tenant)}: 5 activity blocks, then the ${existing.length} existing blocks, then "andere dorpshuizen".`,
    )

    if (apply) {
      await payload.update({
        collection: 'pages',
        id: home.id,
        draft: true,
        overrideAccess: true,
        context: { disableRevalidate: true },
        data: { layout: [...leadingBlocks(), ...existing, ...trailingBlocks()] },
      })
    }
    changed++
  }

  console.log(
    `${apply ? 'Saved' : 'Would save'} ${changed} draft homepage(s).${apply ? ' Open them in the admin to preview and publish.' : ' Run with apply to save them.'}`,
  )
}

// `payload run` exits once this module has loaded, so the work is awaited at the top level.
await run()
