import { feedback, leads } from '../src/catalog.ts'
import { blank, research, type Activity, type Entry, type Notebook } from '../src/notebook.ts'

const allowed = new Set(['bookmark', ...feedback.map(([key]) => key)])
const latest = 'FROM notebook_events WHERE owner = ? AND lead = ? ORDER BY seq DESC LIMIT 1'
type Row = { lead: string; seq: number; saved: number; actions: string }

function entry(row: Row): Entry {
  return { revision: row.seq, saved: Boolean(row.saved), actions: JSON.parse(row.actions) }
}

async function load(db: D1Database, owner: string) {
  // One indexed seek per known discovery, regardless of history length.
  const statement = db.prepare('SELECT lead,seq,saved,actions ' + latest)
  const results = await db.batch<Row>(leads.map((l) => statement.bind(owner, l.id)))
  const entries: Notebook = {}
  for (const {
    results: [row],
  } of results)
    if (row) entries[row.lead] = entry(row)
  return entries
}

function apply(current: Entry, action: string) {
  const { actions, saved } = current
  if (action === 'bookmark') return { saved: !saved, actions, active: !saved }
  const active = !actions.includes(action)
  return {
    saved: saved || (action === research && active),
    actions: active ? [...actions, action] : actions.filter((a) => a !== action),
    active,
  }
}

export async function readPost(request: Request, headers: HeadersInit, limit = 1024) {
  const reject = (status: number) => new Response(null, { status, headers })
  const url = new URL(request.url)
  if (request.method !== 'POST') return reject(405)
  if (request.headers.get('Origin') !== url.origin) return reject(403)
  if (request.headers.get('Content-Type') !== 'application/json') return reject(415)
  // Enforce the limit even for requests without a Content-Length header.
  const reader = request.body?.getReader()
  if (!reader) return reject(400)
  const bytes = new Uint8Array(limit)
  let used = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (used + value.length > bytes.length) {
      await reader.cancel()
      return reject(413)
    }
    bytes.set(value, used)
    used += value.length
  }
  let input: Record<string, unknown>
  try {
    input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, used)))
  } catch {
    return reject(400)
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return reject(400)
  return input
}

export async function notebook(
  request: Request,
  db: D1Database,
  owner: string,
  headers: HeadersInit,
  hasTrigger = true,
) {
  const reject = (status: number) => new Response(null, { status, headers })
  const reply = (body: unknown) => Response.json(body, { headers })
  const url = new URL(request.url)
  if (url.search) return reject(400)
  if (request.method === 'GET') return reply(await load(db, owner))
  const input = await readPost(request, headers)
  if (input instanceof Response) return input
  if (!input || Object.keys(input).some((k) => !['id', 'action', 'revision', 'before'].includes(k)))
    return reject(400)
  const { id, action, revision, before } = input
  if (
    typeof id !== 'string' ||
    !leads.some((l) => l.id === id) ||
    typeof action !== 'string' ||
    typeof revision !== 'number' ||
    !Number.isSafeInteger(revision) ||
    revision < 0
  )
    return reject(400)
  if (action === 'history') {
    if (typeof before !== 'number' || !Number.isSafeInteger(before) || before < 1) return reject(400)
    const { results } = await db
      .prepare(
        'SELECT seq, action, active, occurred FROM notebook_events WHERE owner=? AND lead=? AND seq < ? ORDER BY seq DESC LIMIT 21',
      )
      .bind(owner, id, before)
      .all<Activity>()
    return reply({ events: results.slice(0, 20), more: results.length > 20 })
  }
  if (before !== undefined || (!allowed.has(action) && action !== 'clear')) return reject(400)
  // Compare inside the write statement too. A competing tab can change the
  // current revision between the read and the write. Never replay a toggle.
  const matches = 'COALESCE((SELECT seq ' + latest + '),0) = ?'
  if (action === 'clear') {
    if (!revision) return reject(400)
    const removed = await db
      .prepare('DELETE FROM notebook_events WHERE owner=? AND lead=? AND ' + matches)
      .bind(owner, id, owner, id, revision)
      .run()
    if (!removed.meta.changes) return reject(409)
  } else {
    const row = await db
      .prepare('SELECT lead,seq,saved,actions ' + latest)
      .bind(owner, id)
      .first<Row>()
    const current = row ? entry(row) : blank
    if (current.revision !== revision) return reject(409)
    const next = apply(current, action)
    const insert = db
      .prepare(
        'INSERT INTO notebook_events(owner,lead,action,active,saved,actions) SELECT ?,?,?,?,?,? WHERE ' +
          matches,
      )
      .bind(
        owner,
        id,
        action,
        Number(next.active),
        Number(next.saved),
        JSON.stringify(next.actions),
        owner,
        id,
        revision,
      )
    // Hosted Sites uses schema-only migrations. Mirror the original trigger in the
    // same transaction, before the append, guarded by the same revision.
    const flag = !hasTrigger && action === 'Not Credible' && next.active
    const added = flag
      ? (
          await db.batch([
            db
              .prepare(
                `INSERT INTO research_revisions(owner,lead,action,reason,policy,draft)
        SELECT owner,lead,'flag','',policy,draft FROM research_revisions
        WHERE owner=? AND lead=? AND ${matches} ORDER BY seq DESC LIMIT 1`,
              )
              .bind(owner, id, owner, id, revision),
            insert,
          ])
        )[1]
      : await insert.run()
    if (!added.meta.changes) return reject(409)
  }
  return reply(await load(db, owner))
}
