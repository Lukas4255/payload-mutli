import type { Field } from 'payload'

import deepMerge from '@/utilities/deepMerge'

export type LinkAppearances = 'default' | 'outline' | 'secondary'

export const appearanceOptions: Record<LinkAppearances, { label: string; value: string }> = {
  default: {
    label: 'Default',
    value: 'default',
  },
  outline: {
    label: 'Outline',
    value: 'outline',
  },
  secondary: {
    label: 'Secondary',
    value: 'secondary',
  },
}

type LinkType = (options?: {
  appearances?: LinkAppearances[] | false
  disableLabel?: boolean
  overrides?: Record<string, unknown>
}) => Field

export const link: LinkType = ({ appearances, disableLabel = false, overrides = {} } = {}) => {
  const linkResult: Field = {
    name: 'link',
    type: 'group',
    admin: {
      hideGutter: true,
    },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'type',
            type: 'radio',
            admin: {
              layout: 'horizontal',
              width: '50%',
            },
            defaultValue: 'reference',
            options: [
              {
                label: 'Internal link',
                value: 'reference',
              },
              {
                label: 'Custom URL',
                value: 'custom',
              },
              {
                label: 'Scroll to block',
                value: 'block',
              },
            ],
          },
          {
            name: 'newTab',
            type: 'checkbox',
            admin: {
              style: {
                alignSelf: 'flex-end',
              },
              width: '25%',
            },
            label: 'Open in new tab',
          },
          {
            name: 'openInPopup',
            type: 'checkbox',
            admin: {
              style: {
                alignSelf: 'flex-end',
              },
              width: '25%',
            },
            label: 'Open in popup',
          },
        ],
      },
    ],
  }

  const linkTypes: Field[] = [
    {
      name: 'reference',
      type: 'relationship',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'reference',
      },
      label: 'Document to link to',
      maxDepth: 1,
      relationTo: ['pages'],
      required: true,
    },
    {
      name: 'url',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'custom',
      },
      label: 'Custom URL',
      required: true,
    },
    {
      name: 'blockType',
      type: 'select',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'block',
      },
      label: 'Block type',
      options: [
        { label: 'Archive', value: 'archive' },
        { label: 'Call to Action', value: 'cta' },
        { label: 'Content', value: 'content' },
        { label: 'Form', value: 'formBlock' },
        { label: 'Media', value: 'mediaBlock' },
        { label: 'Vacancies', value: 'vacanciesBlock' },
        { label: 'USP', value: 'uspBlock' },
        { label: 'Agenda', value: 'agendaBlock' },
        { label: 'Content Block', value: 'imageTextBlock' },
        { label: 'Vandaag in het dorpshuis', value: 'activitiesToday' },
        { label: 'Binnenkort', value: 'activitiesUpcoming' },
        { label: 'Binnenlopen', value: 'walkIn' },
        { label: 'Activiteiten per categorie', value: 'activityCategories' },
        { label: 'Jaaragenda', value: 'yearAgenda' },
        { label: 'Infoband', value: 'infoBand' },
        { label: 'Andere dorpshuizen', value: 'venueNetwork' },
      ],
      required: true,
    },
    {
      name: 'blockIndex',
      type: 'number',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'block',
        description: 'Occurrence on the page (0 = first, 1 = second, …)',
      },
      defaultValue: 0,
      label: 'Occurrence',
      min: 0,
    },
  ]

  if (!disableLabel) {
    linkTypes.map((linkType) => ({
      ...linkType,
      admin: {
        ...linkType.admin,
        width: '50%',
      },
    }))

    linkResult.fields.push({
      type: 'row',
      fields: [
        ...linkTypes,
        {
          name: 'label',
          type: 'text',
          admin: {
            width: '50%',
          },
          label: 'Label',
          required: true,
        },
      ],
    })
  } else {
    linkResult.fields = [...linkResult.fields, ...linkTypes]
  }

  if (appearances !== false) {
    let appearanceOptionsToUse = [appearanceOptions.default, appearanceOptions.outline, appearanceOptions.secondary]

    if (appearances) {
      appearanceOptionsToUse = appearances.map((appearance) => appearanceOptions[appearance])
    }

    linkResult.fields.push({
      name: 'appearance',
      type: 'select',
      admin: {
        description: 'Choose how the link should be rendered.',
      },
      defaultValue: 'default',
      options: appearanceOptionsToUse,
    })
  }

  return deepMerge(linkResult, overrides)
}
