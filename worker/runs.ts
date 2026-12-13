import { curiosity } from '../src/ranker.ts'
import { experience } from '../src/experience.ts'
import type { Engine } from '../src/scoring.ts'
import { readPost } from './notebook.ts'

type Row = { seq: number; created: string; snapshot: string }
const unpack = ({ seq, created, snapshot }: Row) => ({ seq, created, run: JSON.parse(snapshot) })

function runHandler<K extends string>(engine: Engine<K>, table: 'curiosity_runs' | 'experience_runs') {
  const { rank, validWeights } = engine
  return async function runs(request: Request, db: D1Database, owner: string, headers: HeadersInit) {
    const reject = (status: number) => new Response(null, { status, headers })
    const reply = (data: unknown) => Response.json(data, { headers })
    const url = new URL(request.url)
    if (request.method === 'GET') {
      if (url.search && !/^\?before=\d+$/.test(url.search)) return reject(400)
      const before = Number(url.searchParams.get('before') ?? Number.MAX_SAFE_INTEGER)
      if (!Number.isSafeInteger(before) || before <= 0) return reject(400)
      const { results } = await db
        .prepare(
          `SELECT seq,created,snapshot FROM ${table} WHERE owner=? AND seq<? ORDER BY seq DESC LIMIT 6`,
        )
        .bind(owner, before)
        .all<Row>()
      return reply({ runs: results.slice(0, 5).map(unpack), more: results.length > 5 })
    }
    if (url.search) return reject(400)
    const input = await readPost(request, headers)
    if (input instanceof Response) return input
    if (Object.keys(input).length !== 1) return reject(400)
    const { remove, weights } = input
    if (typeof remove === 'number' && Number.isSafeInteger(remove) && remove > 0) {
      const result = await db
        .prepare(`DELETE FROM ${table} WHERE owner=? AND seq=?`)
        .bind(owner, remove)
        .run()
      return result.meta.changes ? reply({ removed: remove }) : reject(404)
    }
    if (!validWeights(weights)) return reject(400)
    // Rebuild every score and gate on the server. No client-supplied result can enter history.
    const snapshot = JSON.stringify(rank(weights))
    const row = await db
      .prepare(`INSERT INTO ${table} (owner,snapshot) VALUES (?,?) RETURNING seq,created,snapshot`)
      .bind(owner, snapshot)
      .first<Row>()
    if (!row) return reject(503)
    return reply(unpack(row))
  }
}
export const curiosityRuns = runHandler(curiosity, 'curiosity_runs')
export const experienceRuns = runHandler(experience, 'experience_runs')
