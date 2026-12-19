import type { CollectionConfig } from 'payload'

import { isUser } from '@/access/authenticated'
import { isSuperAdmin, isSuperAdminAccess } from '@/access/isSuperAdmin'
import { adminTenantIds } from '@/access/tenantAdmin'
import type { User } from '@/payload-types'

// ── Helpers ─────────────────────────────────────────────────────────────────

/** All tenant IDs the user belongs to (any role). */
const memberTenantIds = (user: User | null): number[] => {
  if (!user?.tenants?.length) return []
  return user.tenants
    .map((t) => (typeof t.tenant === 'number' ? t.tenant : t.tenant?.id))
    .filter((id): id is number => typeof id === 'number')
}

// ── Collection ───────────────────────────────────────────────────────────────

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  access: {
    /**
     * Super-admins see all tenants.
     * Regular users see only the tenants they belong to.
     * Unauthenticated requests are denied.
     */
    read: ({ req: { user } }) => {
      if (!isUser(user)) return false
      if (isSuperAdmin(user)) return true
      const ids = memberTenantIds(user)
      if (!ids.length) return false
      return { id: { in: ids } }
    },

    /** Only super-admins may create tenants. */
    create: isSuperAdminAccess,

    /**
     * Super-admins may update any tenant.
     * Tenant-admins may update only their own tenant(s).
     */
    update: ({ req: { user } }) => {
      if (!isUser(user)) return false
      if (isSuperAdmin(user)) return true
      const ids = adminTenantIds(user)
      if (!ids.length) return false
      return { id: { in: ids } }
    },

    /** Only super-admins may delete tenants. */
    delete: isSuperAdminAccess,
  },
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'domain',
      type: 'text',
      index: true,
      admin: {
        description: 'Used for domain-based tenant handling',
      },
    },
    {
      name: 'slug',
      type: 'text',
      admin: {
        description: 'Used for url paths, example: /tenant-slug/page-slug',
      },
      index: true,
      required: true,
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'favicon',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'primaryColor',
      type: 'text',
      admin: {
        description: 'Brand color as a hex value, e.g. #cc0000',
        position: 'sidebar',
      },
    },
    {
      name: 'contactInfo',
      type: 'group',
      label: 'Contact information',
      fields: [
        {
          name: 'email',
          type: 'email',
          label: 'E-mailadres',
        },
        {
          name: 'phone',
          type: 'text',
          label: 'Telefoonnummer',
        },
        {
          name: 'address',
          type: 'text',
          label: 'Adres',
        },
        {
          name: 'kvk',
          type: 'text',
          label: 'KVK-nummer',
        },
        {
          name: 'btw',
          type: 'text',
          label: 'BTW-nummer',
        },
        {
          name: 'departments',
          type: 'array',
          label: 'Afdelingen',
          labels: { singular: 'Afdeling', plural: 'Afdelingen' },
          maxRows: 8,
          admin: {
            initCollapsed: true,
            description:
              'Afdelingen in het contactmenu, elk met een eigen e-mailadres. Zonder foto worden de initialen getoond.',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  label: 'Afdeling',
                  required: true,
                  admin: { description: 'Bijv. "Verhuur & ruimtes".' },
                },
                {
                  name: 'email',
                  type: 'email',
                  label: 'E-mailadres',
                  required: true,
                },
              ],
            },
            {
              name: 'photo',
              type: 'upload',
              relationTo: 'media',
              label: 'Foto',
              admin: { description: 'Optioneel. Een vierkante foto werkt het best (wordt rond weergegeven).' },
            },
          ],
        },
      ],
    },
    {
      name: 'openingHours',
      type: 'array',
      label: 'Openingstijden',
      labels: { singular: 'Openingstijd', plural: 'Openingstijden' },
      maxRows: 21,
      admin: {
        initCollapsed: true,
        description:
          'Wanneer je zonder afspraak binnen kunt lopen. Gebruikt voor "Nu open" in de hero en het blok "Gewoon binnenlopen". Een dag zonder regel geldt als gesloten.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'day',
              type: 'select',
              label: 'Dag',
              required: true,
              options: [
                { label: 'Maandag', value: '1' },
                { label: 'Dinsdag', value: '2' },
                { label: 'Woensdag', value: '3' },
                { label: 'Donderdag', value: '4' },
                { label: 'Vrijdag', value: '5' },
                { label: 'Zaterdag', value: '6' },
                { label: 'Zondag', value: '0' },
              ],
              admin: { width: '25%' },
            },
            {
              name: 'opens',
              type: 'text',
              label: 'Open (uu:mm)',
              admin: { width: '20%', placeholder: '09:00' },
            },
            {
              name: 'closes',
              type: 'text',
              label: 'Dicht (uu:mm)',
              admin: { width: '20%', placeholder: '17:00' },
            },
            {
              name: 'note',
              type: 'text',
              label: 'Opmerking',
              admin: {
                width: '35%',
                description: 'Optioneel, bijv. "Alleen bij activiteiten". Zonder tijden wordt alleen dit getoond.',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'showInVenueNetwork',
      type: 'checkbox',
      label: 'Toon in "Ook te beleven in de andere dorpshuizen"',
      defaultValue: false,
      access: {
        update: ({ req: { user } }) => isSuperAdmin(user),
      },
      admin: {
        position: 'sidebar',
        description: 'Alleen super-admins. Zet dit aan voor de dorpshuizen die elkaar promoten.',
      },
    },
    {
      name: 'allowPublicRead',
      type: 'checkbox',
      admin: {
        description:
          'If checked, logging in is not required to read. Useful for building public pages.',
        position: 'sidebar',
      },
      defaultValue: false,
      index: true,
    },
  ],
}
