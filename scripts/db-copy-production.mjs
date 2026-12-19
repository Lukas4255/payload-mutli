#!/usr/bin/env node
/**
 * Copies the production database into a LOCAL database, so changes (and new migrations)
 * can be tested against the real tenants and their content before merging to master.
 *
 *   corepack pnpm db:copy-production -- --yes
 *
 * Reads from .env (or the environment):
 *   PRODUCTION_DATABASE_URL  Public connection URL of the production database. Only read from.
 *   DATABASE_URI             The local database to replace. Must be on localhost.
 *   PRODUCTION_MEDIA_URL     Optional, e.g. https://dorpshuisvlechtwerk.nl. Uploaded files are
 *                            downloaded from there into public/media when they are missing.
 *   PG_BIN                   Optional folder holding pg_dump, pg_restore and psql.
 *
 * Steps: dump production, drop and recreate the local database, restore the dump, run
 * `payload migrate` so the local code's migrations apply, then fetch missing media files.
 * Options: --yes (required: confirms the local database is replaced), --skip-migrate, --skip-media.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = new Set(process.argv.slice(2))

const fail = (message) => {
  console.error(`\n✖ ${message}`)
  process.exit(1)
}

if (existsSync(path.join(repoRoot, '.env'))) process.loadEnvFile(path.join(repoRoot, '.env'))

const sourceUrl = process.env.PRODUCTION_DATABASE_URL
const targetUrl = process.env.DATABASE_URI
const mediaBase = process.env.PRODUCTION_MEDIA_URL?.replace(/\/+$/, '')

if (!sourceUrl) fail('PRODUCTION_DATABASE_URL is not set. Add the public URL of the production database to .env.')
if (!targetUrl) fail('DATABASE_URI is not set.')

const parse = (value, name) => {
  try {
    return new URL(value)
  } catch {
    return fail(`${name} is not a valid connection URL.`)
  }
}
const source = parse(sourceUrl, 'PRODUCTION_DATABASE_URL')
const target = parse(targetUrl, 'DATABASE_URI')
const targetDb = decodeURIComponent(target.pathname.slice(1))

// Never overwrite anything but a local database.
if (!['localhost', '127.0.0.1', '[::1]', '::1'].includes(target.hostname)) {
  fail(`DATABASE_URI points at "${target.hostname}". This script only replaces a database on localhost.`)
}
if (source.hostname === target.hostname && source.port === target.port && source.pathname === target.pathname) {
  fail('PRODUCTION_DATABASE_URL and DATABASE_URI point at the same database.')
}
if (!/^[A-Za-z0-9_-]+$/.test(targetDb)) fail(`Unexpected local database name "${targetDb}".`)

const findBin = (name) => {
  const exe = process.platform === 'win32' ? `${name}.exe` : name
  if (process.env.PG_BIN) return path.join(process.env.PG_BIN, exe)
  const onPath = spawnSync(process.platform === 'win32' ? 'where' : 'which', [name], { encoding: 'utf8' })
  if (onPath.status === 0) return onPath.stdout.split(/\r?\n/)[0].trim()
  if (process.platform === 'win32') {
    const root = 'C:\\Program Files\\PostgreSQL'
    if (existsSync(root)) {
      const versions = readdirSync(root).filter((v) => /^\d+$/.test(v)).sort((a, b) => Number(b) - Number(a))
      for (const version of versions) {
        const candidate = path.join(root, version, 'bin', exe)
        if (existsSync(candidate)) return candidate
      }
    }
  }
  return fail(`${name} not found. Install the PostgreSQL client tools or set PG_BIN.`)
}

const pgDump = findBin('pg_dump')
const pgRestore = findBin('pg_restore')
const psql = findBin('psql')

const describe = (url) => `${url.hostname}:${url.port || 5432}${url.pathname}`
console.log(`Production (read only): ${describe(source)}`)
console.log(`Local (replaced):       ${describe(target)}`)

if (!args.has('--yes')) {
  console.log('\nThis drops and recreates the local database. Run again with --yes to go ahead.')
  process.exit(0)
}

const run = (bin, binArgs, options = {}) => {
  const result = spawnSync(bin, binArgs, { stdio: ['ignore', 'inherit', 'inherit'], ...options })
  const name = bin === process.execPath ? path.basename(binArgs[0]) : path.basename(bin)
  if (result.status !== 0) fail(`${name} failed (exit ${result.status}).`)
  return result
}

const adminUrl = new URL(target)
adminUrl.pathname = '/postgres'

const dumpFile = path.join(tmpdir(), `payload-production-${Date.now()}.dump`)

try {
  console.log('\n1/4 Dumping production…')
  run(pgDump, ['--format=custom', '--no-owner', '--no-acl', `--file=${dumpFile}`, source.toString()])

  console.log(`2/4 Recreating local database "${targetDb}"…`)
  run(psql, [
    adminUrl.toString(),
    '--quiet',
    '--set=ON_ERROR_STOP=1',
    `--command=DROP DATABASE IF EXISTS "${targetDb}" WITH (FORCE);`,
    `--command=CREATE DATABASE "${targetDb}";`,
  ])

  console.log('3/4 Restoring…')
  run(pgRestore, ['--no-owner', '--no-acl', '--exit-on-error', `--dbname=${target.toString()}`, dumpFile])
} finally {
  rmSync(dumpFile, { force: true })
}

if (args.has('--skip-migrate')) {
  console.log('4/4 Skipping migrations (--skip-migrate).')
} else {
  console.log('4/4 Running migrations from this checkout…')
  const payloadBin = path.join(repoRoot, 'node_modules', 'payload', 'bin.js')
  // Production mode, so Payload never tries to push a dev schema instead of migrating.
  // A database that was ever changed in dev mode (schema push) makes migrate ask before it
  // goes on, so stdin is passed through for that question.
  run(process.execPath, [payloadBin, 'migrate'], {
    stdio: 'inherit',
    cwd: repoRoot,
    env: { ...process.env, DATABASE_URI: target.toString(), NODE_ENV: 'production', NODE_OPTIONS: '--no-deprecation' },
  })
}

if (args.has('--skip-media') || !mediaBase) {
  if (!mediaBase) console.log('\nPRODUCTION_MEDIA_URL is not set, so uploaded files were not downloaded.')
} else {
  await downloadMedia()
}

console.log('\n✔ Done. Start the app and open http://localhost:3000/?tenant=<slug> to view a tenant.')

async function downloadMedia() {
  // Every filename column of the media table: the original plus each image size.
  const columns = execFileSync(
    psql,
    [
      target.toString(),
      '--tuples-only',
      '--no-align',
      "--command=SELECT column_name FROM information_schema.columns WHERE table_name = 'media' AND (column_name = 'filename' OR column_name LIKE 'sizes\\_%\\_filename')",
    ],
    { encoding: 'utf8' },
  )
    .split(/\r?\n/)
    .map((c) => c.trim())
    .filter((c) => /^[a-z0-9_]+$/.test(c))

  if (!columns.length) return

  const union = columns.map((c) => `SELECT "${c}" FROM media WHERE "${c}" IS NOT NULL`).join(' UNION ')
  const files = execFileSync(psql, [target.toString(), '--tuples-only', '--no-align', `--command=${union}`], {
    encoding: 'utf8',
  })
    .split(/\r?\n/)
    .map((f) => f.trim())
    .filter((f) => f && !f.includes('/') && !f.includes('\\') && !f.startsWith('.'))

  const mediaDir = path.join(repoRoot, 'public', 'media')
  mkdirSync(mediaDir, { recursive: true })

  const missing = files.filter((file) => !existsSync(path.join(mediaDir, file)))
  console.log(`\nDownloading ${missing.length} of ${files.length} media files from ${mediaBase}…`)

  let failed = 0
  for (const file of missing) {
    const response = await fetch(`${mediaBase}/api/media/file/${encodeURIComponent(file)}`)
    if (!response.ok) {
      failed++
      console.warn(`  could not download ${file} (${response.status})`)
      continue
    }
    writeFileSync(path.join(mediaDir, file), Buffer.from(await response.arrayBuffer()))
  }
  if (failed) console.warn(`${failed} files could not be downloaded.`)
}
