import type { Block, Field } from 'payload'

import { ACTIVITY_CATEGORIES } from '@/utilities/activities/constants'

const eyebrow = (defaultValue?: string): Field => ({
  name: 'eyebrow',
  type: 'text',
  label: 'Eyebrow',
  defaultValue,
  admin: { description: 'Klein label boven de kop.' },
})

const heading = (defaultValue?: string): Field => ({
  name: 'heading',
  type: 'text',
  label: 'Kop',
  defaultValue,
})

/** "Vandaag in het dorpshuis": a dark band with today's activities. */
export const ActivitiesTodayBlock: Block = {
  slug: 'activitiesToday',
  interfaceName: 'ActivitiesTodayBlock',
  labels: { singular: 'Vandaag in het dorpshuis', plural: 'Vandaag in het dorpshuis' },
  fields: [
    heading('In het dorpshuis'),
    {
      name: 'emptyText',
      type: 'text',
      label: 'Tekst als er vandaag niets gepland staat',
      defaultValue: 'Vandaag geen activiteiten, maar je bent welkom voor een kop koffie.',
    },
  ],
}

/** "Deze week": cards for the coming days, generated from Activities. */
export const ActivitiesUpcomingBlock: Block = {
  slug: 'activitiesUpcoming',
  interfaceName: 'ActivitiesUpcomingBlock',
  labels: { singular: 'Binnenkort (activiteiten)', plural: 'Binnenkort (activiteiten)' },
  fields: [
    eyebrow('Deze week'),
    heading('Volop te beleven'),
    {
      type: 'row',
      fields: [
        {
          name: 'period',
          type: 'select',
          label: 'Periode',
          defaultValue: 'week',
          required: true,
          options: [
            { label: 'Komende 7 dagen', value: 'week' },
            { label: 'Komende 14 dagen', value: 'twoWeeks' },
            { label: 'Komende 31 dagen', value: 'month' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'limit',
          type: 'number',
          label: 'Maximaal aantal',
          defaultValue: 8,
          min: 1,
          max: 24,
          admin: { width: '33%' },
        },
        {
          name: 'category',
          type: 'select',
          label: 'Alleen categorie',
          options: ACTIVITY_CATEGORIES.map((c) => ({ label: c.label, value: c.value })),
          admin: { width: '33%', description: 'Leeg = alle categorieën.' },
        },
      ],
    },
    {
      name: 'onePerActivity',
      type: 'checkbox',
      label: 'Elke activiteit maar één keer tonen',
      defaultValue: true,
      admin: { description: 'Toont van wekelijkse activiteiten alleen de eerstvolgende keer.' },
    },
  ],
}

/** "Gewoon binnenlopen": walk-in moments, opening hours and directions. */
export const WalkInBlock: Block = {
  slug: 'walkIn',
  interfaceName: 'WalkInBlock',
  labels: { singular: 'Gewoon binnenlopen', plural: 'Gewoon binnenlopen' },
  fields: [
    eyebrow('Gewoon binnenlopen'),
    heading('Geen plannen? Ook welkom.'),
    {
      name: 'text',
      type: 'textarea',
      label: 'Tekst',
      defaultValue:
        'Je hoeft nergens voor te komen. Schuif aan voor een kop koffie, lees de krant of doe een potje kaarten. Er zit altijd wel iemand.',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Vaste inloopmomenten',
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'icon',
              type: 'text',
              label: 'Icoon',
              admin: { width: '30%', description: 'Font Awesome, bijv. "fa-solid fa-mug-hot".' },
            },
            { name: 'title', type: 'text', label: 'Titel', required: true, admin: { width: '30%' } },
            { name: 'text', type: 'text', label: 'Tekst', admin: { width: '40%' } },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'showOpeningHours',
          type: 'checkbox',
          label: 'Toon openingstijden van het dorpshuis',
          defaultValue: true,
        },
        {
          name: 'showAddress',
          type: 'checkbox',
          label: 'Toon adres en routeknop',
          defaultValue: true,
        },
      ],
    },
  ],
}

/** "Het hele jaar door": the four categories with their regular activities. */
export const ActivityCategoriesBlock: Block = {
  slug: 'activityCategories',
  interfaceName: 'ActivityCategoriesBlock',
  labels: { singular: 'Het hele jaar door', plural: 'Het hele jaar door' },
  fields: [eyebrow('Het hele jaar door'), heading('Elke week iets te doen')],
}

/** "Op de agenda": month-by-month overview, like the newspaper cards. */
export const YearAgendaBlock: Block = {
  slug: 'yearAgenda',
  interfaceName: 'YearAgendaBlock',
  labels: { singular: 'Jaaragenda', plural: 'Jaaragenda' },
  fields: [
    eyebrow('Op de agenda'),
    heading(),
    {
      name: 'text',
      type: 'textarea',
      label: 'Tekst',
      defaultValue: 'Elke maand iets bijzonders. Zet ze alvast in je agenda.',
    },
    {
      name: 'year',
      type: 'number',
      label: 'Jaar',
      min: 2024,
      max: 2100,
      admin: { description: 'Leeg = het huidige jaar, of het volgende jaar als er dit jaar niets meer op de agenda staat. Kop is leeg? Dan wordt het "Het jaar <jaar>".' },
    },
    {
      name: 'source',
      type: 'select',
      label: 'Welke activiteiten',
      defaultValue: 'featured',
      options: [
        { label: 'Alleen uitgelichte activiteiten', value: 'featured' },
        { label: 'Alle eenmalige en maand-activiteiten', value: 'all' },
      ],
    },
  ],
}

/** "Wist je dat…": dark band with a story and a frequency table. */
export const InfoBandBlock: Block = {
  slug: 'infoBand',
  interfaceName: 'InfoBandBlock',
  labels: { singular: 'Wist je dat… (band)', plural: 'Wist je dat… (banden)' },
  fields: [
    eyebrow('Wist je dat…'),
    heading(),
    { name: 'text', type: 'textarea', label: 'Tekst' },
    {
      name: 'rows',
      type: 'array',
      label: 'Tabel',
      maxRows: 10,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', label: 'Frequentie', required: true, admin: { width: '30%' } },
            {
              name: 'items',
              type: 'textarea',
              label: 'Activiteiten (één per regel)',
              required: true,
              admin: { width: '70%' },
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'tableHeadingLeft', type: 'text', label: 'Kolomkop links', defaultValue: 'Frequentie' },
        { name: 'tableHeadingRight', type: 'text', label: 'Kolomkop rechts', defaultValue: 'Activiteit' },
      ],
    },
  ],
}

/** "Ook te beleven in de andere dorpshuizen". */
export const VenueNetworkBlock: Block = {
  slug: 'venueNetwork',
  interfaceName: 'VenueNetworkBlock',
  labels: { singular: 'Andere dorpshuizen', plural: 'Andere dorpshuizen' },
  fields: [heading('Ook te beleven in de andere dorpshuizen')],
}

export const activityBlocks = [
  ActivitiesTodayBlock,
  ActivitiesUpcomingBlock,
  WalkInBlock,
  ActivityCategoriesBlock,
  YearAgendaBlock,
  InfoBandBlock,
  VenueNetworkBlock,
]
