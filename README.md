<p align="center">
  <a href="https://funkyton.com/payload-cms/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://res.cloudinary.com/hczpmiapo/image/upload/v1732576652/Static%20assets/Logos/payload_V3_mhv6wc.png">
      <source media="(prefers-color-scheme: light)" srcset="https://res.cloudinary.com/hczpmiapo/image/upload/v1732576652/Static%20assets/Logos/payload_V3_mhv6wc.png">
      <img alt="Payload CMS logo" src="https://res.cloudinary.com/hczpmiapo/image/upload/v1732576652/Static%20assets/Logos/payload_V3_mhv6wc.png" width=100>
    </picture>
  </a>
  <a href="https://railway.app/template/L8TUlT?referralCode=-Yg50p">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://railway.app/brand/logo-light.svg">
      <source media="(prefers-color-scheme: light)" srcset="https://railway.app/brand/logo-dark.svg">
      <img alt="Railway logo" src="https://railway.app/brand/logo-light.svg" width=100>
    </picture>
  </a>
</p>

<h2 align="center">
  Payload CMS V3 Website Template<br>
  <a href="https://railway.app/deploy/L8TUlT?referralCode=-Yg50p">One-click deploy on Railway!</a>
</h2>

<h1 align="center">
  Need help?<br>
  <a href="https://funkyton.com/payload-cms/">Step by step guide and instructions</a>
</h1>

<p align="center">
  A powerful, flexible, and production-ready Payload CMS V3 website builder with PostgreSQL database.
</p>

<p align="center">
  <a href="https://github.com/payloadcms/payload/blob/main/CONTRIBUTING.md">
    <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat" alt="PRs welcome!" />
  </a>
  <a href="https://discord.gg/payload">
    <img src="https://img.shields.io/badge/chat-on%20discord-7289DA.svg" alt="Discord Chat" />
  </a>
</p>

## About this boilerplate

This boilerplate is a pre-configured, ready-to-deploy solution for Payload CMS as a website builder. It includes a fully-working backend, enterprise-grade admin panel, and a beautifully designed, production-ready website. This template is optimized for seamless deployment on [Railway](https://railway.app?referralCode=-Yg50p), and uses PostgreSQL for both local development and production environments.

## Version Info

- **Payload CMS**: `3.82.1`
- **Next.js**: `16.2.3`
- **Node.js**: `^18.20.2 || >=20.9.0`

## Preconfigured Features & Integrations

- **Authentication**: Robust user authentication system
- **Access Control**: Role-based access control for admins and users. Only super-admins can grant the `super-admin` role (except the first user created during onboarding). Tenant-admins can create, edit and delete the non-super-admin users of the tenants they administer. Everyone else can only edit their own account and cannot change their own tenant memberships.
- **Premium Content**: Gated content for authenticated users
- **Comments**: User commenting system with admin approval
- **Layout Builder**: Flexible content creation with pre-configured blocks
- **Draft Preview**: Preview unpublished content before going live
- **SEO**: Built-in SEO optimization tools
- **Redirects**: Easy management of URL redirects
- **Contact drawer**: The header's Contact button opens a per-tenant drawer with e-mail, phone, company details and optional departments (name, e-mail, photo or initials), managed under *Tenants → Contact information → Afdelingen*
- **Activities & agenda**: Per-tenant activities with a public agenda (see below)
- **PostgreSQL Support**: Configured for both local and production use
- **MCP server**: `@payloadcms/plugin-mcp` exposes an MCP endpoint (see below)

### MCP Server

The [MCP plugin](https://payloadcms.com/docs/plugins/mcp) serves an MCP endpoint at `POST /api/mcp` so AI clients (Claude, Cursor, VS Code, ...) can read and edit content.

- Exposed: `pages`, `posts`, `vacancies`, `activities` and `categories` (find/create/update), `media`, `comments`, `header` and `footer` (find/update), `tenants` (find). Deletes are never exposed. Configured in `src/plugins/index.ts`.
- Keys are managed under **MCP → API Keys** in the admin panel, by super-admins only. Each key is tied to a user and only gets the capabilities ticked on that key. Requests run as that user, so normal access control and tenant scoping still apply; a key owned by a super-admin can reach every tenant.
- An API key is never treated as a signed-in user outside `/api/mcp` (see `isUser` in `src/access/authenticated.ts`).

Connect Claude Code (the key is shown once when you create it):

```bash
claude mcp add --transport http Payload https://<your-domain>/api/mcp --header "Authorization: Bearer <API_KEY>"
```

When `STAGING_BASIC_AUTH_*` is set, Basic Auth also protects `/api/mcp`, so MCP clients cannot reach it unless Basic Auth is off.

### Activities & Agenda

Each dorpshuis (tenant) manages its activities under **Activiteiten** in the admin panel.

- **Schedule types**: a single date (`once`), a repeating schedule (`recurring`: weekly, every other week, or the nth/last weekday of the month), only a month and year when the date is not fixed yet (`month`), or no date at all (`ongoing`). All dates and times are shown in Europe/Amsterdam time.
- **Access**: vrije inloop, gratis, aanmelden, kaartjes or via a club. For `kaartjes` the *Weeztix-shoplink* field holds the ticket shop URL. The full Weeztix integration (shop widget and availability) is not built yet.
- **Public pages**: `/agenda` lists what is on, with filters for period (`?periode=vandaag|week|maand|jaar`), category (`?categorie=<slug>`) and access (`?toegang=gratis|kaartjes`). `/agenda/<slug>` shows one activity with a ticket or sign-up button, the next dates, schema.org Event data and an `.ics` download at `/agenda/<slug>/ics`. Both are included in the sitemap.
- **Homepage blocks**: *Vandaag in het dorpshuis*, *Binnenkort*, *Binnenlopen* (with opening hours and route), *Categorieën*, *Jaaragenda*, *Infoband* and *Andere dorpshuizen*.
- **Opening hours and "Nu open"**: set per tenant under *Tenants → Openingstijden*. The High Impact hero can show the live open status and a label on each of its photos. *Tonen bij andere dorpshuizen* (super-admin only) decides which tenants appear in the *Andere dorpshuizen* block.
- **Old Agenda blocks**: `corepack pnpm activities:import-agenda` lists the rows of the old hand-filled Agenda blocks that it would copy into Activities. Add `apply` (a plain word: `payload run` drops `--flags`) to create them as drafts for an editor to check and publish. The Agenda blocks themselves are left as they are.
- **Activity blocks on homepages**: `corepack pnpm activities:add-blocks` lists the tenant homepages that would get the activity blocks. `corepack pnpm activities:add-blocks apply skip=sporthalparkzicht` saves them as a draft (blocks first, existing content after, *Andere dorpshuizen* last) and leaves the published homepage as it is. Homepages that already have activity blocks are skipped.

### Railway Setup

Use one-click deploy template:

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/L8TUlT?referralCode=-Yg50p)

Memory and network settings for Railway:

- `pnpm start` caps the Node heap at 768 MB (`--max-old-space-size=768`). Without a cap, Node sizes its heap from the container limit and idles at ~1.5 GB, which Railway bills per GB-minute.
- Set `MALLOC_ARENA_MAX=2` on the service to limit glibc memory fragmentation from `sharp` image processing.
- Railway's private network is not reachable during the build, which runs `payload migrate` and static generation. Keep `DATABASE_URI` on the public Postgres URL for the build and set `DATABASE_RUNTIME_URI=${{Postgres.DATABASE_URL}}` so the running server uses the private network (no egress costs).

### Local Setup

1. Clone proejct: (recommeded) Laucnh on Railway and ejct [watch how](https://www.youtube.com/watch?v=LJFek8JP8TE). Alternatively clone this repo or fork it.
2. Copy `.env.example` to `.env` (fill in your own values..)
3. Start PostgreSQL: `docker compose up -d postgres`
4. Install dependencies: `pnpm install` or `npm install`
5. Run development mode: `pnpm dev` or `npm run dev`
or
6. Build the project: `pnpm build` or `npm run build`
7. Start the server: `pnpm start` or `npm run start`

### Testing Locally With Production Data

There is no separate staging environment: changes are tested locally before a human merges `staging` into `master`.

**Viewing a tenant locally.** `localhost` is not a tenant's domain, so choose one with `?tenant=<slug>`, for example `http://localhost:3000/?tenant=dorpshuisvlechtwerk`. The choice is kept in a cookie while you click around; `?tenant=` (empty) clears it. This needs `TENANT_SLUG_OVERRIDE_ENABLED=true` in `.env`. Never set it in production. If `STAGING_PREVIEW_SECRET` is set, also pass `&secret=<value>` when choosing.

**Copying production.** `corepack pnpm db:copy-production -- --yes` replaces your local database with a copy of production, then runs this checkout's migrations on it, so new migrations are tested against real content before they reach production. Production is only read from.

- Set `PRODUCTION_DATABASE_URL` in `.env` to the public URL of the production database (Railway → Postgres → Variables → `DATABASE_PUBLIC_URL`). Keep it out of git.
- `DATABASE_URI` is the database that is replaced. The script refuses anything that is not on `localhost`.
- With `PRODUCTION_MEDIA_URL` (e.g. `https://dorpshuisvlechtwerk.nl`) it also downloads uploaded files that are missing from `public/media`.
- It needs the PostgreSQL client tools (`pg_dump`, `pg_restore`, `psql`) of at least the production server's version. It finds them on `PATH`, in `PG_BIN`, or in `C:\Program Files\PostgreSQL\<version>\bin` on Windows.
- Without `--yes` it only shows what it would replace. `--skip-migrate` and `--skip-media` skip those steps.

### End-to-End Testing

The Playwright suite boots a fresh PostgreSQL container, builds the app from scratch, creates the first admin user (with the `super-admin` role) through the onboarding UI, seeds the demo content via `POST /next/seed`, checks the seeded posts on the public site, checks the seeded activities on `/agenda`, their detail and `.ics` routes and the homepage activity blocks, checks that a tenant chosen with `?tenant=` sticks while browsing, submits a visitor comment through the public comments API, approves it in the admin UI, and verifies it is only publicly readable after approval.

The seed is tenant-scoped: it creates (or reuses) a `demo` tenant whose domain is the host the seed is triggered on (`127.0.0.1` in e2e), and only clears and recreates that tenant's content. Categories are shared and reused by title. It refuses to run on a host that belongs to another tenant, and `/next/seed` is restricted to super-admins.

Before the first run, make sure Docker Desktop is running. The suite starts a fresh PostgreSQL container automatically.
For test determinism, the e2e harness uses bundled local seed images only during the test run. Normal seeding continues to use the hosted seed images.

1. Install everything required for e2e: `corepack pnpm e2e:install`
2. Run the suite headlessly: `corepack pnpm test:e2e`
3. Run the suite with a visible browser: `corepack pnpm test:e2e:headed`
4. Run the suite slowly and keep the browser open for manual review: `corepack pnpm test:e2e:manual`

What `e2e:install` does:

- Installs project dependencies
- Rebuilds native dependencies used by the app on Windows, including `sharp` and `esbuild`
- Downloads the Chromium browser used by Playwright

If you prefer `npm`, you can run:

1. `npm run e2e:install`
2. `npm run test:e2e`
3. `npm run test:e2e:headed`
4. `npm run test:e2e:manual`

`test:e2e:manual` runs the suite in headed mode with a visible slowdown between actions and pauses only at the end of the happy path. While paused, the browser stays open so you can click around and manually inspect seeded content, the admin area, and public pages. When you are done, resume or stop the Playwright session from the inspector/terminal.


### Requirements

- **Database**: PostgreSQL
- **Node.js**: Compatible version as specified in `package.json`

## Useful Resources

- **Blog post about this template**: [Read here](https://funkyton.com/payload-cms/)
- **Official Payload Documentation**: [Read here](https://payloadcms.com/docs)

<p align="center">
  <a href="https://funkyton.com/">
    A template by,
    <br><br>
    <picture>
      <img alt="FUNKYTON logo" src="https://res-5.cloudinary.com/hczpmiapo/image/upload/q_auto/v1/ghost-blog-images/funkyton-logo.png" width=200>
    </picture>
  </a>
</p>
