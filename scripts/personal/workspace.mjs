import { notebook } from '../../worker/notebook.ts'
import { curiosityRuns, experienceRuns } from '../../worker/runs.ts'
import { researchCases } from '../../worker/research.ts'
import { editorial } from '../../worker/editorial.ts'
import { leads } from '../../src/catalog.ts'

const routes = new Map([
  ['/api/notebook', notebook],
  ['/api/curiosity', curiosityRuns],
  ['/api/experience', experienceRuns],
  ['/api/research', researchCases],
  ['/api/editorial', editorial],
])
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
}
const deny = (status) => new Response(null, { status, headers })
export async function hash(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

// First attachment requires a verified recipient email. Subsequent requests use
// the stable per-Site identity, even if the account email changes later.
async function workspaceOwner(db, req) {
  const visitor = req.headers.get('oai-authenticated-user-id')
  if (!visitor) return null
  const receipt = await db
    .prepare("SELECT recipient,visitor FROM discovery_copy WHERE slot='initial'")
    .first()
  if (!receipt) return 'new:' + visitor
  if (receipt.visitor) return receipt.visitor === visitor ? 'imported' : null
  const email = req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()
  if (!email || (await hash(email)) !== receipt.recipient) return null
  const claim = await db
    .prepare("UPDATE discovery_copy SET visitor=? WHERE slot='initial' AND (visitor IS NULL OR visitor=?)")
    .bind(visitor, visitor)
    .run()
  return claim.meta.changes === 1 ? 'imported' : null
}
export async function workspace(req, env, path) {
  if (!routes.has(path) && path !== '/api/collection') return
  try {
    if (!req.headers.get('oai-authenticated-user-id')) return deny(403)
    if (
      req.method !== 'GET' &&
      (req.method !== 'POST' || req.headers.get('origin') !== new URL(req.url).origin)
    )
      return deny(403)
    const owner = await workspaceOwner(env.DB, req)
    if (!owner) return deny(403)
    if (path === '/api/collection') {
      if (req.method !== 'GET') return deny(405)
      const result = await notebook(req, env.DB, owner, headers)
      if (!result.ok) return result
      const items = await result.json()
      return Response.json(
        leads.filter((l) => items[l.id]?.saved).map(({ id, title }) => ({ id, title })),
        { headers },
      )
    }
    const handler = routes.get(path)
    return await handler(req, env.DB, owner, headers, false)
  } catch {
    return deny(503)
  }
}
