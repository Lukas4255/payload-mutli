import type { CollectionConfig, Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { slugField } from '@/fields/slug'
import {
  ACTIVITY_ADMISSIONS,
  ACTIVITY_CATEGORIES,
  ACTIVITY_LABELS,
  WEEKDAYS,
} from '@/utilities/activities/constants'

const timeValidate = (value: unknown) => {
  if (value === null || value === undefined || value === '') return true
  return /^([01]\d|2[0-3])[:.][0-5]\d$/.test(String(value)) || 'Gebruik uu:mm, bijv. 14:00'
}

// Schedule fields only apply to one schedule type, so they are required only for that type.
const requiredFor =
  (type: string, message: string) =>
  (value: unknown, { siblingData }: { siblingData: { scheduleType?: string } }) =>
    siblingData?.scheduleType !== type || (value !== null && value !== undefined && value !== '') || message

const isType =
  (...types: string[]) =>
  (_: unknown, siblingData: { scheduleType?: string }) =>
    types.includes(siblingData?.scheduleType ?? '')

const scheduleFields: Field[] = [
  {
    name: 'scheduleType',
    type: 'select',
    label: 'Soort planning',
    required: true,
    defaultValue: 'once',
    options: [
      { label: 'Eenmalig (datum en tijd)', value: 'once' },
      { label: 'Terugkerend (vaste dag en tijd)', value: 'recurring' },
      { label: 'Alleen maand bekend (jaaragenda)', value: 'month' },
      { label: 'Doorlopend (alleen omschrijving)', value: 'ongoing' },
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'startsAt',
        type: 'date',
        label: 'Start',
        validate: requiredFor('once', 'Vul een startdatum en -tijd in.'),
        admin: {
          condition: isType('once'),
          date: { pickerAppearance: 'dayAndTime', timeFormat: 'HH:mm', displayFormat: 'd MMM yyyy HH:mm' },
          width: '50%',
        },
      },
      {
        name: 'endsAt',
        type: 'date',
        label: 'Einde',
        admin: {
          condition: isType('once'),
          date: { pickerAppearance: 'dayAndTime', timeFormat: 'HH:mm', displayFormat: 'd MMM yyyy HH:mm' },
          width: '50%',
        },
      },
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'frequency',
        type: 'select',
        label: 'Hoe vaak',
                defaultValue: 'weekly',
        options: [
          { label: 'Elke week', value: 'weekly' },
          { label: 'Om de week', value: 'biweekly' },
          { label: 'Elke maand', value: 'monthly' },
        ],
        admin: { condition: isType('recurring'), width: '33%' },
      },
      {
        name: 'weekday',
        type: 'select',
        label: 'Dag',
        validate: requiredFor('recurring', 'Kies een dag.'),
        options: WEEKDAYS.map((day) => ({ label: day.label, value: day.value })),
        admin: { condition: isType('recurring'), width: '33%' },
      },
      {
        name: 'weekOfMonth',
        type: 'select',
        label: 'Welke week van de maand',
        options: [
          { label: 'Eerste', value: '1' },
          { label: 'Tweede', value: '2' },
          { label: 'Derde', value: '3' },
          { label: 'Vierde', value: '4' },
          { label: 'Laatste', value: 'last' },
        ],
        defaultValue: '1',
        admin: {
          condition: (_, siblingData) =>
            siblingData?.scheduleType === 'recurring' && siblingData?.frequency === 'monthly',
          width: '33%',
        },
      },
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'startTime',
        type: 'text',
        label: 'Van (uu:mm)',
        validate: timeValidate,
        admin: { condition: isType('recurring'), width: '25%', placeholder: '14:00' },
      },
      {
        name: 'endTime',
        type: 'text',
        label: 'Tot (uu:mm)',
        validate: timeValidate,
        admin: { condition: isType('recurring'), width: '25%', placeholder: '16:00' },
      },
      {
        name: 'validFrom',
        type: 'date',
        label: 'Vanaf',
        admin: {
          condition: isType('recurring'),
          width: '25%',
          date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
          description: 'Bij "om de week": de eerste keer.',
        },
      },
      {
        name: 'validUntil',
        type: 'date',
        label: 'Tot en met',
        admin: {
          condition: isType('recurring'),
          width: '25%',
          date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
        },
      },
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'month',
        type: 'select',
        label: 'Maand',
        validate: requiredFor('month', 'Kies een maand.'),
        options: [
          'januari',
          'februari',
          'maart',
          'april',
          'mei',
          'juni',
          'juli',
          'augustus',
          'september',
          'oktober',
          'november',
          'december',
        ].map((label, i) => ({ label, value: String(i + 1) })),
        admin: { condition: isType('month'), width: '50%' },
      },
      {
        name: 'year',
        type: 'number',
        label: 'Jaar',
        validate: requiredFor('month', 'Vul een jaar in.'),
        min: 2024,
        max: 2100,
        admin: { condition: isType('month'), width: '50%' },
      },
    ],
  },
  {
    name: 'scheduleNote',
    type: 'text',
    label: 'Omschrijving planning',
    admin: {
      description:
        'Optioneel, overschrijft de automatische tekst. Bijv. "Iedere woensdagavond" of "Datum volgt".',
    },
  },
]

export const Activities: CollectionConfig<'activities'> = {
  slug: 'activities',
  labels: {
    singular: 'Activiteit',
    plural: 'Activiteiten',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    summary: true,
    category: true,
    tenant: true,
  },
  admin: {
    defaultColumns: ['title', 'category', 'scheduleType', 'admission', 'tenant', '_status'],
    useAsTitle: 'title',
    description:
      'Alles wat er in het dorpshuis gebeurt. Activiteiten verschijnen automatisch op de homepage-blokken en op /agenda.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Titel',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Inhoud',
          fields: [
            {
              name: 'category',
              type: 'select',
              label: 'Categorie',
              required: true,
              options: ACTIVITY_CATEGORIES.map((c) => ({ label: c.label, value: c.value })),
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Foto',
            },
            {
              name: 'summary',
              type: 'textarea',
              label: 'Korte omschrijving',
              maxLength: 240,
              admin: { description: 'Eén of twee zinnen voor de kaarten in de agenda.' },
            },
            {
              name: 'description',
              type: 'richText',
              label: 'Uitgebreide omschrijving',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                ],
              }),
            },
            {
              name: 'labels',
              type: 'select',
              label: 'Labels',
              hasMany: true,
              options: ACTIVITY_LABELS.map((l) => ({ label: l.label, value: l.value })),
            },
          ],
        },
        {
          label: 'Wanneer & waar',
          fields: [
            ...scheduleFields,
            {
              name: 'room',
              type: 'text',
              label: 'Ruimte',
              admin: { description: 'Bijv. "Grote zaal" of "Foyer".' },
            },
            {
              name: 'organizer',
              type: 'text',
              label: 'Organisator',
              admin: { description: 'Leeg = het dorpshuis zelf. Anders bijv. de naam van de vereniging.' },
            },
          ],
        },
        {
          label: 'Toegang & kaartjes',
          fields: [
            {
              name: 'admission',
              type: 'select',
              label: 'Toegang',
              required: true,
              defaultValue: 'walkIn',
              options: ACTIVITY_ADMISSIONS.map((a) => ({ label: a.label, value: a.value })),
            },
            {
              name: 'price',
              type: 'number',
              label: 'Prijs vanaf (€)',
              min: 0,
              admin: {
                step: 0.5,
                condition: (_, siblingData) =>
                  ['tickets', 'register'].includes(siblingData?.admission ?? ''),
              },
            },
            {
              name: 'ticketUrl',
              type: 'text',
              label: 'Weeztix-shoplink',
              admin: {
                condition: (_, siblingData) => siblingData?.admission === 'tickets',
                description:
                  'De link naar de Weeztix-shop van deze activiteit, bijv. https://shop.weeztix.com/…',
              },
              validate: (value: unknown, { siblingData }: { siblingData: { admission?: string } }) => {
                if (siblingData?.admission !== 'tickets') return true
                if (!value) return 'Vul de Weeztix-shoplink in.'
                return /^https:\/\//.test(String(value)) || 'Gebruik een volledige https://-link.'
              },
            },
            {
              name: 'externalUrl',
              type: 'text',
              label: 'Link voor meer info of aanmelden',
              admin: {
                condition: (_, siblingData) =>
                  ['register', 'club', 'free', 'walkIn'].includes(siblingData?.admission ?? ''),
                description: 'Bijv. de website van de vereniging of een aanmeldformulier.',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Uitgelicht',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Toont de activiteit in de jaaragenda op de homepage.',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) return new Date()
            return value
          },
        ],
      },
    },
    ...slugField('title'),
  ],
  versions: {
    drafts: {
      autosave: { interval: 100 },
    },
    maxPerDoc: 50,
  },
}
