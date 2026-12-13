import { linked } from '../src/connections.ts'
import { findLead, leads } from '../src/catalog.ts'
import {
  claimTemplate,
  decisions,
  domains,
  emptyCase,
  emptyReview,
  evaluate,
  evidenceTemplate,
  kinds,
  policyVersion,
  provenance,
  ratings,
  sourceTemplate,
  stances,
  states,
  type Draft,
  type Review,
} from '../src/research.ts'
import { readPost } from './notebook.ts'

export function matches<T extends object>(input: unknown, template: T): input is T {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false
  const record = input as Record<string, unknown>
  return (
    Object.keys(record).length === Object.keys(template).length &&
    Object.entries(template).every(([key, v]) => {
      const value = record[key]
      if (Array.isArray(v)) return Array.isArray(value)
      if (typeof v === 'boolean') return typeof value === 'boolean'
      return typeof value === 'string' && value.length <= 3000 && !value.includes('\0')
    })
  )
}
function validDay(s: string) {
  if (!s) return true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const date = new Date(s)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === s
}
const positive = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0
const idPattern = /^[a-zA-Z0-9_-]{1,64}$/
export function validDraft(d: unknown, today: string, source?: string): d is Draft {
  if (
    !matches(d, emptyCase) ||
    !d.question.trim() ||
    !Object.hasOwn(domains, d.domain) ||
    d.sources.length > 30 ||
    d.claims.length > 30
  )
    return false
  const ids = new Set<string>()
  const add = (id: string) => {
    if (!idPattern.test(id) || ids.has(id)) return false
    ids.add(id)
    return true
  }
  const parents = new Map<string, string>()
  for (const s of d.sources) {
    if (
      !matches(s, sourceTemplate) ||
      !add(s.id) ||
      !s.title.trim() ||
      !Object.hasOwn(provenance, s.kind) ||
      !validDay(s.accessed) ||
      s.accessed > today ||
      !validDay(s.recheck) ||
      Boolean(s.derivedFrom) !== (s.kind === 'copy')
    )
      return false
    parents.set(s.id, s.derivedFrom)
  }
  for (const id of parents.keys()) {
    const seen = new Set<string>()
    let p = id
    while (p) {
      if (!parents.has(p) || seen.has(p)) return false
      seen.add(p)
      p = parents.get(p)!
    }
  }
  for (const c of d.claims) {
    // Existing M6 snapshots omit targetId. Require an explicit catalog edge for new associations.
    const attached = !!c && Object.hasOwn(c, 'targetId')
    if (
      !matches(c, attached ? { ...claimTemplate, targetId: '' } : claimTemplate) ||
      (attached && (!source || c.kind === 'fact' || !linked(source, c.targetId!))) ||
      !add(c.id) ||
      !c.text.trim() ||
      !Object.hasOwn(kinds, c.kind) ||
      !Object.hasOwn(states, c.label) ||
      c.label === 'verified' ||
      c.evidence.length > 30
    )
      return false
    for (const e of c.evidence) {
      if (
        !matches(e, evidenceTemplate) ||
        !add(e.id) ||
        !parents.has(e.source) ||
        !Object.hasOwn(stances, e.stance) ||
        !Object.hasOwn(ratings, e.rating)
      )
        return false
    }
  }
  return true
}
function validReview(r: unknown, d: Draft, today: string): r is Review {
  return (
    matches(r, emptyReview) &&
    !!r.reviewer.trim() &&
    !!r.method.trim() &&
    !!r.limits.trim() &&
    validDay(r.expertDate) &&
    r.expertDate <= today &&
    Object.hasOwn(decisions, r.expertDecision) &&
    r.confirmed.length <= d.claims.length &&
    new Set(r.confirmed).size === r.confirmed.length &&
    r.confirmed.every((id) => d.claims.some((c) => c.id === id))
  )
}
type Row = {
  seq: number
  created: string
  action: string
  reason: string
  draft: string
  review: string | null
  policy: number
}
const latest = 'FROM research_revisions WHERE owner=? AND lead=? ORDER BY seq DESC LIMIT 1'
const same = 'COALESCE((SELECT seq ' + latest + '),0)=?'
const fields = 'seq,created,action,reason,policy,draft,review'
const stamp = () => new Date().toISOString().slice(0, 10)

export async function researchCases(request: Request, db: D1Database, owner: string, headers: HeadersInit) {
  const reject = (status: number) => new Response(null, { status, headers })
  const reply = (value: unknown) => Response.json(value, { headers })
  if (new URL(request.url).search) return reject(400)
  if (request.method === 'GET') {
    // One indexed seek per catalog entry, independent of the revision count.
    const { results } = await db
      .prepare(
        `SELECT lead,seq,created,action,substr(json_extract(draft,'$.question'),1,160) AS question
         FROM research_revisions WHERE owner=? AND seq IN (
           SELECT (SELECT seq FROM research_revisions WHERE owner=? AND lead=item.value ORDER BY seq DESC LIMIT 1)
           FROM json_each(?) AS item
         ) ORDER BY seq DESC`,
      )
      .bind(owner, owner, JSON.stringify(leads.map((l) => l.id)))
      .all()
    return reply(results)
  }
  const input = await readPost(request, headers, 98304)
  if (input instanceof Response) return input
  const { id, op, revision, seq, before } = input
  if (typeof id !== 'string' || !findLead(id) || typeof op !== 'string') return reject(400)
  const keys = (...extra: string[]) => Object.keys(input).every((k) => ['op', 'id', ...extra].includes(k))
  // Inspect only the latest revision per admissible source. Older attachments
  // must disappear when a claim moves or its source is erased.
  if (op === 'incoming' && keys()) {
    const candidates = leads.filter((l) => linked(l.id, id)).map((l) => l.id)
    const { results } = await db
      .prepare(
        `
      SELECT lead FROM research_revisions WHERE owner=? AND seq IN (
        SELECT (SELECT seq FROM research_revisions WHERE owner=? AND lead=item.value ORDER BY seq DESC LIMIT 1)
        FROM json_each(?) item
      ) AND EXISTS (
        SELECT 1 FROM json_each(draft,'$.claims') c
        WHERE json_extract(c.value,'$.targetId')=? AND json_extract(c.value,'$.kind') IN ('relationship','causal')
      )`,
      )
      .bind(owner, owner, JSON.stringify(candidates), id)
      .all<{ lead: string }>()
    return reply(results.map((row) => row.lead))
  }
  const history = async (cursor: number) => {
    const { results } = await db
      .prepare(
        'SELECT seq,created,action,reason FROM research_revisions WHERE owner=? AND lead=? AND seq<? ORDER BY seq DESC LIMIT 11',
      )
      .bind(owner, id, cursor)
      .all()
    return { history: results.slice(0, 10), more: results.length > 10 }
  }
  if (op === 'history')
    return positive(before) && keys('before') ? reply(await history(before)) : reject(400)
  async function hasFlag() {
    const latestEntry = await db
      .prepare('SELECT actions FROM notebook_events WHERE owner=? AND lead=? ORDER BY seq DESC LIMIT 1')
      .bind(owner, id)
      .first<{ actions: string }>()
    return latestEntry ? JSON.parse(latestEntry.actions).includes('Not Credible') : false
  }
  const read = async () => {
    const row =
      seq === undefined
        ? await db
            .prepare('SELECT ' + fields + ' ' + latest)
            .bind(owner, id)
            .first<Row>()
        : await db
            .prepare('SELECT ' + fields + ' FROM research_revisions WHERE owner=? AND lead=? AND seq=?')
            .bind(owner, id, seq)
            .first<Row>()
    if (!row && seq !== undefined) return reject(404)
    const flagged = await hasFlag()
    const draft: Draft = row ? JSON.parse(row.draft) : emptyCase
    const review: Review | null = row?.review ? JSON.parse(row.review) : null
    const base = row ?? { seq: 0, action: 'draft', reason: '', created: '', policy: policyVersion }
    const assessment = evaluate(draft, review, flagged, stamp(), base.policy)
    return reply({
      record: { ...base, draft, review, flagged, assessment },
      ...(await history(Number.MAX_SAFE_INTEGER)),
    })
  }
  if (op === 'read') return keys('seq') && (seq === undefined || positive(seq)) ? read() : reject(400)
  if (!positive(revision) && revision !== 0) return reject(400)
  if (op === 'erase') {
    if (!revision || !keys('revision')) return reject(400)
    const result = await db
      .prepare('DELETE FROM research_revisions WHERE owner=? AND lead=? AND ' + same)
      .bind(owner, id, owner, id, revision)
      .run()
    if (!result.meta.changes) return reject(409)
    return read()
  }
  let draft: string,
    review: string | null = null,
    reason = ''
  if (op === 'draft') {
    if (
      !keys('revision', 'draft', 'reason') ||
      !validDraft(input.draft, stamp(), id) ||
      typeof input.reason !== 'string' ||
      input.reason.length > 500
    )
      return reject(400)
    draft = JSON.stringify(input.draft)
    if (new TextEncoder().encode(draft).length > 88000) return reject(413)
    reason = input.reason.trim()
    if (revision && !reason) {
      const prior = await db
        .prepare('SELECT review ' + latest)
        .bind(owner, id)
        .first<Row>()
      if (prior?.review) return reject(400)
    }
  } else {
    if (!revision || !(op === 'review' || op === 'reopen')) return reject(400)
    const row = await db
      .prepare('SELECT ' + fields + ' ' + latest)
      .bind(owner, id)
      .first<Row>()
    if (!row || row.seq !== revision) return reject(409)
    draft = row.draft
    if (op === 'review') {
      if (row.review !== null) return reject(409)
      if (
        !keys('revision', 'review') ||
        row.policy !== policyVersion ||
        !validReview(input.review, JSON.parse(draft), stamp())
      )
        return reject(400)
      if (await hasFlag()) return reject(409)
      review = JSON.stringify(input.review)
    } else {
      if (
        !keys('revision', 'reason') ||
        typeof input.reason !== 'string' ||
        !input.reason.trim() ||
        input.reason.length > 500
      )
        return reject(400)
      reason = input.reason.trim()
    }
  }
  const result = await db
    .prepare(
      'INSERT INTO research_revisions(owner,lead,action,reason,policy,draft,review) SELECT ?,?,?,?,?,?,? WHERE ' +
        same,
    )
    .bind(owner, id, op, reason, policyVersion, draft, review, owner, id, revision)
    .run()
  if (!result.meta.changes) return reject(409)
  return read()
}
