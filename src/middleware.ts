import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow Railway's healthcheck through before any auth gate.
  if (pathname === '/api/health') {
    return NextResponse.next()
  }

  // ── Basic Auth gate ────────────────────────────────────────────────────────
  // Protects the entire staging site (including /admin and /api) when
  // STAGING_BASIC_AUTH_USER and STAGING_BASIC_AUTH_PASS are set.
  // Uses btoa() — safe in Edge Runtime (no Buffer dependency).
  const basicUser = process.env.STAGING_BASIC_AUTH_USER
  const basicPass = process.env.STAGING_BASIC_AUTH_PASS

  if (basicUser && basicPass) {
    const authorization = request.headers.get('authorization')
    const expected = 'Basic ' + btoa(`${basicUser}:${basicPass}`)
    if (authorization !== expected) {
      return new NextResponse('Authentication required', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="Staging"' },
      })
    }
  }

  // ── Tenant slug override ───────────────────────────────────────────────────
  // For local testing: `?tenant=<slug>` shows that tenant's frontend on a host
  // that is not its domain (localhost). The choice is kept in a cookie so it
  // survives clicking around; `?tenant=` (empty) clears it.
  // Skipped for /admin and /api routes — only relevant for the frontend.
  // Requires TENANT_SLUG_OVERRIDE_ENABLED=true. When STAGING_PREVIEW_SECRET is
  // set, the ?secret= param must also match before a new choice is accepted.
  const overrideEnabled = process.env.TENANT_SLUG_OVERRIDE_ENABLED === 'true'

  if (overrideEnabled && !pathname.startsWith('/admin') && !pathname.startsWith('/api')) {
    return tenantOverride(request)
  }

  // A cookie left over from a run with the override on must not leak into one without it.
  if (!overrideEnabled && request.cookies.has(TENANT_COOKIE)) {
    const response = NextResponse.next()
    response.cookies.delete(TENANT_COOKIE)
    return response
  }

  return NextResponse.next()
}

const TENANT_COOKIE = 'tenant-override'
const SLUG_PATTERN = /^[a-z0-9-]{1,100}$/

function tenantOverride(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const requested = searchParams.get('tenant')
  const stagingSecret = process.env.STAGING_PREVIEW_SECRET
  const secretOk = !stagingSecret || searchParams.get('secret') === stagingSecret

  let tenantSlug = request.cookies.get(TENANT_COOKIE)?.value
  let setCookie: 'set' | 'clear' | null = null

  if (requested !== null && secretOk) {
    if (SLUG_PATTERN.test(requested)) {
      tenantSlug = requested
      setCookie = 'set'
    } else {
      tenantSlug = undefined
      setCookie = 'clear'
    }
  }

  if (tenantSlug && !SLUG_PATTERN.test(tenantSlug)) {
    tenantSlug = undefined
    setCookie = 'clear'
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.delete('x-tenant-slug')
  if (tenantSlug) requestHeaders.set('x-tenant-slug', tenantSlug)

  const response = NextResponse.next({ request: { headers: requestHeaders } })

  if (setCookie === 'set' && tenantSlug) {
    response.cookies.set(TENANT_COOKIE, tenantSlug, { httpOnly: true, sameSite: 'lax', path: '/' })
  } else if (setCookie === 'clear') {
    response.cookies.delete(TENANT_COOKIE)
  }

  return response
}

export const config = {
  // Expanded from before to include /admin and /api so Basic Auth covers them.
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico).*)'],
}
