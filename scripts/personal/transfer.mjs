// Linked only in a one-off transfer build. Sites authenticates service requests
// first. A separate temporary secret is required, including for the receipt.
import { hash } from './workspace.mjs'

export const fields = {
  notebook_events: 'seq,lead,action,active,saved,actions,occurred',
  curiosity_runs: 'seq,created,snapshot',
  experience_runs: 'seq,created,snapshot',
  research_revisions: 'seq,lead,created,action,reason,policy,draft,review',
  editorial_revisions:
    'seq,lead,brand,story,revision,research,assignment,created,draft,decision,previous,package_id,snapshot,digest',
}
const tables = Object.keys(fields)
const empty = tables.map((name) => 'NOT EXISTS (SELECT 1 FROM ' + name + ')').join(' AND ')
const reject = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
export async function transfer(req, env) {
  const key = env.DISCOVERY_TRANSFER_KEY
  const h = req.headers
  if (
    !key ||
    h.has('origin') ||
    h.has('sec-fetch-site') ||
    h.has('oai-authenticated-user-id') ||
    (await hash(h.get('x-copy-key') || '')) !== (await hash(key))
  )
    return reject(403)
  const db = env.DB
  try {
    if (req.method === 'POST') {
      if (h.get('content-type') !== 'application/json' || Number(h.get('content-length')) > 4000000)
        return reject(415)
      const { recipient, records } = await req.json()
      if (!/^[0-9a-f]{64}$/.test(recipient) || !tables.every((t) => Array.isArray(records[t])))
        return reject(400)
      // D1 batch is atomic. Abort on a second copy or if a new workspace already exists.
      const commands = [
        db
          .prepare(
            "INSERT INTO discovery_copy(slot,recipient) VALUES('initial', CASE WHEN " +
              empty +
              ' THEN ? ELSE NULL END)',
          )
          .bind(recipient),
      ]
      for (const t of tables) {
        const keys = fields[t].split(',')
        if (
          records[t].some(
            (row) =>
              !Array.isArray(row) ||
              row.length !== keys.length ||
              !Number.isSafeInteger(row[0]) ||
              row[0] <= 0,
          )
        )
          return reject(400)
        if (!records[t].length) continue
        const select = keys.map((_, i) => "json_extract(value,'$[" + i + "]')").join(',')
        commands.push(
          db
            .prepare(
              'INSERT INTO ' +
                t +
                ' (owner,' +
                fields[t] +
                ") SELECT 'imported'," +
                select +
                ' FROM json_each(?)',
            )
            .bind(JSON.stringify(records[t])),
        )
      }
      await db.batch(commands)
    } else if (req.method !== 'GET') return reject(405)
    const receipt = await db.prepare("SELECT recipient FROM discovery_copy WHERE slot='initial'").first()
    if (!receipt) return reject(404)
    const records = {}
    for (const t of tables)
      records[t] = await db
        .prepare('SELECT ' + fields[t] + ' FROM ' + t + " WHERE owner='imported' ORDER BY seq")
        .raw()
    return Response.json(
      { digest: await hash(JSON.stringify([receipt.recipient, ...tables.map((t) => records[t])])) },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch {
    return reject(409)
  }
}
