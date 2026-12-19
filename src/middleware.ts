import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ── Tenant slug override ───────────────────────────────────────────────────
  // For local testing: `?tenant=<slug>` shows that tenant's frontend on a host
  // that is not its domain (localhost). The choice is kept in a cookie so it
  // survives clicking around; `?tenant=` (empty) clears it.
  // Skipped for /admin and /api routes — only relevant for the frontend.
  // Requires TENANT_SLUG_OVERRIDE_ENABLED=true.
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

  let tenantSlug = request.cookies.get(TENANT_COOKIE)?.value
  let setCookie: 'set' | 'clear' | null = null

  if (requested !== null) {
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
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico).*)'],
}
