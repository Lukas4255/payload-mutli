import { expect, test, type Locator, type Page } from '@playwright/test'

import {
  adminEmail,
  adminPassword,
  commentText,
  contactDepartments,
  seededPosts,
  targetPost,
} from './env'

const manualReviewMode = process.env.E2E_MANUAL_REVIEW === 'true'

async function maybeFill(page: Page, label: RegExp, value: string) {
  const field = page.getByLabel(label)

  if (await field.count()) {
    await field.fill(value)
  }
}

async function fillFirst(locator: Locator, value: string) {
  await expect(locator.first()).toBeVisible()
  await locator.first().fill(value)
}

async function fillVisiblePasswordFields(page: Page, value: string) {
  const namedPassword = page.locator('input[name="password"]')
  const namedConfirmPassword = page.locator('input[name="confirmPassword"]')

  if (await namedPassword.count()) {
    await fillFirst(namedPassword, value)
  }

  if (await namedConfirmPassword.count()) {
    await fillFirst(namedConfirmPassword, value)
    return
  }

  const visiblePasswordInputs = page.locator('input[type="password"]:visible')
  const count = await visiblePasswordInputs.count()

  for (let index = 0; index < count; index += 1) {
    await visiblePasswordInputs.nth(index).fill(value)
  }
}

async function expectDashboard(page: Page, timeout = 15000) {
  await expect(page).toHaveURL(/\/admin\/?$/, { timeout })
  await expect(page.getByRole('link', { name: /^posts$/i }).first()).toBeVisible({ timeout })
}

// Only super-admins can manage tenants and run the seed, so the first admin gets that role
async function selectSuperAdminRole(page: Page) {
  await page.locator('#field-roles .rs__control').click()
  await page.locator('.rs__option', { hasText: /^super-admin$/ }).click()
}

async function createFirstAdmin(page: Page) {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/create-first-user/)

  if (await page.locator('input[name="email"]').count()) {
    await fillFirst(page.locator('input[name="email"]'), adminEmail)
  } else {
    await fillFirst(page.getByLabel(/email/i), adminEmail)
  }

  await maybeFill(page, /^name$/i, 'Playwright Admin')
  await fillVisiblePasswordFields(page, adminPassword)
  await selectSuperAdminRole(page)

  await page
    .getByRole('button', {
      name: /create( first user)?|continue|create/i,
    })
    .first()
    .click({ force: true })

  await expectDashboard(page)

  const meResponse = await page.request.get('/api/users/me')
  expect(meResponse.ok()).toBeTruthy()
  const { user } = await meResponse.json()
  expect(user?.roles).toContain('super-admin')
}

// Seeds the demo tenant for the host the tests run on, so the public pages resolve to it
async function seedDatabase(page: Page) {
  const response = await page.request.post('/next/seed', { timeout: 120000 })

  expect(response.status(), await response.text()).toBe(200)
}

async function getPostID(page: Page, slug: string) {
  const response = await page.request.get('/api/posts', {
    params: {
      depth: '0',
      limit: '1',
      'where[slug][equals]': slug,
    },
  })

  expect(response.ok()).toBeTruthy()

  const body = await response.json()
  const id = body.docs[0]?.id

  if (!id) {
    throw new Error(`Seeded post ${slug} not found`)
  }

  return id as number
}

async function approveComment(page: Page) {
  await page.goto('/admin/collections/comments')

  const commentLink = page.getByRole('link', { name: commentText }).first()
  await expect(commentLink).toBeVisible({ timeout: 30000 })
  await commentLink.click()

  const isApproved = page.getByRole('checkbox', { name: /is approved/i })
  const saveButton = page.getByRole('button', { name: /^save$/i }).first()

  await expect(isApproved).toBeVisible()
  if (!(await isApproved.isChecked())) {
    await isApproved.click()
  }

  if (await saveButton.isDisabled()) {
    await isApproved.click()
    await isApproved.click()
  }

  if (await saveButton.isEnabled()) {
    await saveButton.click()
  } else {
    const commentID = page.url().match(/\/comments\/(\d+)/)?.[1]

    if (!commentID) {
      throw new Error('Unable to determine comment ID for approval fallback')
    }

    const response = await page.request.patch(`/api/comments/${commentID}`, {
      data: {
        isApproved: true,
        publishedAt: new Date().toISOString(),
      },
    })

    if (!response.ok()) {
      throw new Error(`Comment approval fallback failed with status ${response.status()}`)
    }

    await page.reload()
  }

  await expect(isApproved).toBeChecked()
}

async function getApprovedCommentCount(page: Page) {
  const response = await page.request.get('/api/comments', {
    params: {
      depth: '0',
      limit: '10',
      'where[content][equals]': commentText,
      'where[isApproved][equals]': 'true',
    },
  })

  expect(response.ok()).toBeTruthy()

  const body = await response.json()

  return body.docs.length as number
}

async function verifySeededPosts(page: Page) {
  await page.goto('/posts')

  for (const post of seededPosts) {
    await expect(page.getByRole('link', { name: post.title }).first()).toBeVisible()
  }

  for (const post of seededPosts) {
    const response = await page.goto(`/posts/${post.slug}`)

    expect(response?.ok(), `Expected seeded post page /posts/${post.slug} to respond successfully`).toBeTruthy()
    await expect(page.getByRole('heading', { name: post.title })).toBeVisible()
  }
}

// The post pages no longer render a comment form, so visitors' comments go through the public API
async function submitPublicComment(page: Page, postID: number) {
  const response = await page.request.post('/api/comments', {
    data: {
      content: commentText,
      author: { name: 'Playwright Visitor', email: 'visitor@example.com' },
      post: postID,
    },
  })

  expect(response.status(), await response.text()).toBe(201)
}

test('supports onboarding, seeding, and comment moderation', async ({ browser, page }) => {
  await createFirstAdmin(page)
  await seedDatabase(page)

  const publicContext = await browser.newContext()
  const publicPage = await publicContext.newPage()

  await verifySeededPosts(publicPage)

  await submitPublicComment(publicPage, await getPostID(page, targetPost.slug))
  expect(await getApprovedCommentCount(publicPage)).toBe(0)

  await approveComment(page)

  await expect
    .poll(async () => getApprovedCommentCount(publicPage), {
      timeout: 30000,
    })
    .toBe(1)

  if (manualReviewMode) {
    await publicPage.goto(`/posts/${targetPost.slug}`)
    await publicPage.bringToFront()
    await publicPage.pause()
  }

  await publicContext.close()
})

// Relies on the super-admin and demo tenant created by the onboarding test above.
test('shows tenant departments in the contact drawer', async ({ browser, request }) => {
  const login = await request.post('/api/users/login', {
    data: { email: adminEmail, password: adminPassword },
  })
  expect(login.ok(), await login.text()).toBeTruthy()
  const { token } = await login.json()
  const headers = { Authorization: `JWT ${token}` }

  const tenantsResponse = await request.get('/api/tenants', {
    headers,
    params: { depth: '0', limit: '1', 'where[slug][equals]': 'demo' },
  })
  expect(tenantsResponse.ok()).toBeTruthy()
  const tenantID = (await tenantsResponse.json()).docs[0]?.id
  expect(tenantID, 'Seeded demo tenant not found').toBeTruthy()

  const updateResponse = await request.patch(`/api/tenants/${tenantID}`, {
    headers,
    data: { contactInfo: { departments: contactDepartments } },
  })
  expect(updateResponse.ok(), await updateResponse.text()).toBeTruthy()

  const publicContext = await browser.newContext()
  const publicPage = await publicContext.newPage()

  await publicPage.goto('/posts')
  await publicPage.getByRole('button', { name: /contact/i }).first().click()

  const drawer = publicPage.getByRole('dialog', { name: 'Contact' })
  await expect(drawer).toBeInViewport()

  for (const department of contactDepartments) {
    await expect(drawer.getByText(department.name, { exact: true })).toBeVisible()
    await expect(drawer.getByRole('link', { name: department.email })).toHaveAttribute(
      'href',
      `mailto:${department.email}`,
    )
  }

  // Without a photo the avatar shows initials, ignoring words like "&"
  await expect(drawer.getByText('SO', { exact: true })).toBeVisible()

  await publicContext.close()
})

// Relies on the demo content seeded by the onboarding test above. The seed dates its activities
// relative to the moment of seeding: Kienavond is a one-off event three days out (with Weeztix
// tickets), Spelletjesmiddag repeats weekly from two days out, Stamppottenbuffet only has a
// month, and Judo and Koffie en krant are regular activities.
test('shows activities in the agenda, on their own page and on the homepage', async ({ browser }) => {
  const publicContext = await browser.newContext()
  const publicPage = await publicContext.newPage()

  await publicPage.goto('/agenda')
  await expect(publicPage.getByRole('heading', { name: 'Wat is er te doen?' })).toBeVisible()
  const list = publicPage.getByTestId('agenda-list')
  await expect(list.getByRole('link', { name: /Kienavond/ })).toBeVisible()
  await expect(list.getByRole('link', { name: /Spelletjesmiddag/ }).first()).toBeVisible()

  await publicPage.getByRole('link', { name: 'Met kaartjes' }).click()
  await expect(publicPage).toHaveURL(/toegang=kaartjes/)
  await expect(list.getByRole('link', { name: /Kienavond/ })).toBeVisible()
  await expect(list.getByRole('link', { name: /Spelletjesmiddag/ })).toHaveCount(0)

  await publicPage.goto('/agenda?periode=jaar')
  await expect(publicPage.getByRole('heading', { name: /Later dit jaar/ })).toBeVisible()
  await expect(list.getByRole('link', { name: /Stamppottenbuffet/ })).toBeVisible()
  const regular = publicPage.locator('section', { has: publicPage.getByRole('heading', { name: 'Vaste activiteiten' }) })
  await expect(regular.getByRole('link', { name: /Judo voor kinderen/ })).toBeVisible()
  await expect(regular.getByRole('link', { name: /Koffie en krant/ })).toBeVisible()

  await publicPage.goto('/agenda/kienavond')
  await expect(publicPage.getByRole('heading', { level: 1, name: 'Kienavond' })).toBeVisible()
  await expect(publicPage.getByTestId('ticket-link')).toHaveAttribute(
    'href',
    'https://example.com/weeztix-demo-kienavond',
  )
  await expect(publicPage.getByRole('link', { name: 'Zet in mijn agenda' })).toHaveAttribute(
    'href',
    '/agenda/kienavond/ics',
  )

  const ics = await publicPage.request.get('/agenda/kienavond/ics')
  expect(ics.ok()).toBeTruthy()
  expect(ics.headers()['content-type']).toContain('text/calendar')
  const icsBody = await ics.text()
  expect(icsBody).toContain('SUMMARY:Kienavond')
  expect(icsBody).toMatch(/DTSTART;TZID=Europe\/Amsterdam:\d{8}T193000/)

  const weeklyIcs = await (await publicPage.request.get('/agenda/spelletjesmiddag/ics')).text()
  expect(weeklyIcs).toContain('RRULE:FREQ=WEEKLY;BYDAY=')

  const missing = await publicPage.goto('/agenda/bestaat-niet')
  expect(missing?.status()).toBe(404)

  await publicPage.goto('/')
  await expect(publicPage.getByTestId('activities-upcoming').getByRole('link', { name: /Kienavond/ })).toBeVisible()
  await expect(publicPage.getByTestId('activity-categories').getByRole('link', { name: /Sport & bewegen/ })).toBeVisible()
  await expect(publicPage.getByTestId('walk-in').getByRole('heading', { name: 'Openingstijden' })).toBeVisible()
  await expect(publicPage.getByTestId('year-agenda').getByRole('link', { name: 'Stamppottenbuffet' })).toBeVisible()

  if (manualReviewMode) {
    await publicPage.bringToFront()
    await publicPage.pause()
  }

  await publicContext.close()
})

// Relies on the super-admin and demo tenant created by the onboarding test above.
// A super-admin who is also a member of one tenant must still be offered every tenant in the
// "Assigned Tenant" picker, both on collections with their own tenant field overrides (pages)
// and on collections using the root tenant field config (media).
test('lets a super-admin assign tenants outside their own memberships', async ({ page }) => {
  const { request } = page
  const login = await request.post('/api/users/login', {
    data: { email: adminEmail, password: adminPassword },
  })
  expect(login.ok(), await login.text()).toBeTruthy()
  const { token, user } = await login.json()
  const headers = { Authorization: `JWT ${token}` }

  const findTenantID = async (slug: string) => {
    const response = await request.get('/api/tenants', {
      headers,
      params: { depth: '0', limit: '1', 'where[slug][equals]': slug },
    })
    expect(response.ok()).toBeTruthy()
    return (await response.json()).docs[0]?.id as number | undefined
  }

  const demoTenantID = await findTenantID('demo')
  expect(demoTenantID, 'Seeded demo tenant not found').toBeTruthy()

  let otherTenantID = await findTenantID('playwright-other')
  if (!otherTenantID) {
    const created = await request.post('/api/tenants', {
      headers,
      data: { name: 'Playwright Other', slug: 'playwright-other', domain: 'other.example.test' },
    })
    expect(created.status(), await created.text()).toBe(201)
    otherTenantID = (await created.json()).doc.id
  }

  const setMemberships = async (tenants: { tenant: number; roles: string[] }[]) => {
    const response = await request.patch(`/api/users/${user.id}`, { headers, data: { tenants } })
    expect(response.ok(), await response.text()).toBeTruthy()
  }

  await setMemberships([{ tenant: demoTenantID!, roles: ['tenant-admin'] }])

  try {
    const actionTimeout = { timeout: 15000 }

    for (const collection of ['pages', 'media']) {
      // Login sets a tenant cookie for the host; without it nothing is preselected
      await page.context().clearCookies({ name: 'payload-tenant' })
      await page.goto(`/admin/collections/${collection}/create`)

      // The modal opens by itself when no tenant is selected yet. Pages autosave a draft with
      // the user's first tenant instead, so there it is opened from the document menu.
      const modal = page.locator('.assign-tenant-field-modal')
      const openedByItself = await modal
        .waitFor({ state: 'visible', timeout: 5000 })
        .then(() => true, () => false)

      if (!openedByItself) {
        await page.locator('.doc-controls__popup .popup-button').click(actionTimeout)
        await page
          .getByRole('button', { name: /^(assign tenant|toewijzen tenant)$/i })
          .click(actionTimeout)
        await expect(modal).toBeVisible()
      }

      await modal.locator('.rs__control').click(actionTimeout)
      await expect(page.locator('.rs__option', { hasText: 'Playwright Other' })).toBeVisible()
    }
  } finally {
    await setMemberships([])
  }
})

test('redirects www hosts to their apex domain', async ({ request }) => {
  const response = await request.get('/posts?page=2', {
    headers: { host: 'www.example-tenant.nl' },
    maxRedirects: 0,
  })

  expect(response.status()).toBe(308)
  expect(response.headers()['location']).toBe('https://example-tenant.nl/posts?page=2')
})

// Locally a tenant is chosen with ?tenant=<slug> (TENANT_SLUG_OVERRIDE_ENABLED=true in e2e). The
// choice must stick while clicking around, beat the demo tenant that owns this host, and clear
// again with an empty ?tenant=.
test('remembers a tenant chosen with ?tenant= while browsing', async ({ browser, request }) => {
  const login = await request.post('/api/users/login', {
    data: { email: adminEmail, password: adminPassword },
  })
  expect(login.ok(), await login.text()).toBeTruthy()
  const headers = { Authorization: `JWT ${(await login.json()).token}` }

  const existing = await request.get('/api/tenants', {
    headers,
    params: { depth: '0', limit: '1', 'where[slug][equals]': 'playwright-other' },
  })
  if (!(await existing.json()).docs.length) {
    const created = await request.post('/api/tenants', {
      headers,
      data: { name: 'Playwright Other', slug: 'playwright-other', domain: 'other.example.test' },
    })
    expect(created.status(), await created.text()).toBe(201)
  }

  const publicContext = await browser.newContext()
  const publicPage = await publicContext.newPage()
  const intro = publicPage.getByText(/^Alles wat er in .* gebeurt\./)

  await publicPage.goto('/agenda?tenant=playwright-other')
  await expect(intro).toContainText('Playwright Other')

  // Following a link drops the query string; the cookie keeps the choice
  await publicPage.getByRole('link', { name: 'Komende maand' }).click()
  await expect(publicPage).toHaveURL(/periode=maand/)
  await expect(intro).toContainText('Playwright Other')

  // The demo tenant's activities are not shown under another tenant
  const foreign = await publicPage.goto('/agenda/kienavond')
  expect(foreign?.status()).toBe(404)

  await publicPage.goto('/agenda?tenant=')
  await expect(intro).toContainText('Demo')
  await publicPage.goto('/agenda/kienavond')
  await expect(publicPage.getByRole('heading', { level: 1, name: 'Kienavond' })).toBeVisible()

  await publicContext.close()
})
