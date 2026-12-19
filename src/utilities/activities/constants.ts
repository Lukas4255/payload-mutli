// Shared option lists for the Activities collection and the frontend that renders it.
// The four categories match the "Het hele jaar door" columns in the Altena Nieuws pages.

export const ACTIVITY_CATEGORIES = [
  { value: 'sport', label: 'Sport & bewegen', slug: 'sport-en-bewegen', icon: 'fa-solid fa-person-running' },
  { value: 'meet', label: 'Ontmoeten & ontspannen', slug: 'ontmoeten-en-ontspannen', icon: 'fa-solid fa-mug-hot' },
  { value: 'culture', label: 'Cultuur & creativiteit', slug: 'cultuur-en-creativiteit', icon: 'fa-solid fa-palette' },
  { value: 'learn', label: 'Leren & ontwikkelen', slug: 'leren-en-ontwikkelen', icon: 'fa-solid fa-lightbulb' },
] as const

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number]['value']

export const ACTIVITY_ADMISSIONS = [
  { value: 'walkIn', label: 'Vrije inloop' },
  { value: 'free', label: 'Gratis' },
  { value: 'register', label: 'Aanmelden' },
  { value: 'tickets', label: 'Kaartjes (Weeztix)' },
  { value: 'club', label: 'Via vereniging' },
] as const

export type ActivityAdmission = (typeof ACTIVITY_ADMISSIONS)[number]['value']

export const ACTIVITY_LABELS = [
  { value: 'dementiaFriendly', label: 'Dementievriendelijk' },
  { value: 'kids', label: 'Voor kinderen' },
  { value: 'families', label: 'Voor het hele gezin' },
  { value: 'seniors', label: '55+' },
  { value: 'carersFree', label: 'Mantelzorgers gratis' },
] as const

// Values follow JavaScript's Date#getDay (0 = Sunday) so they can be compared directly.
export const WEEKDAYS = [
  { value: '1', label: 'Maandag', short: 'ma' },
  { value: '2', label: 'Dinsdag', short: 'di' },
  { value: '3', label: 'Woensdag', short: 'wo' },
  { value: '4', label: 'Donderdag', short: 'do' },
  { value: '5', label: 'Vrijdag', short: 'vr' },
  { value: '6', label: 'Zaterdag', short: 'za' },
  { value: '0', label: 'Zondag', short: 'zo' },
] as const

export const MONTHS = [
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
] as const

export const categoryBySlug = (slug?: string | null) =>
  ACTIVITY_CATEGORIES.find((c) => c.slug === slug)

export const categoryLabel = (value?: string | null) =>
  ACTIVITY_CATEGORIES.find((c) => c.value === value)?.label ?? ''

export const admissionLabel = (value?: string | null) =>
  value === 'tickets' ? 'Kaartjes' : (ACTIVITY_ADMISSIONS.find((a) => a.value === value)?.label ?? '')

export const labelText = (value?: string | null) =>
  ACTIVITY_LABELS.find((l) => l.value === value)?.label ?? ''
